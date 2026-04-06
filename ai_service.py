from flask import Flask, request, jsonify

from flask_cors import CORS

from ortools.sat.python import cp_model



app = Flask(__name__)

CORS(app)                             



@app.route('/', methods=['GET'])

def index():

    return jsonify({

        "status": "AI Scheduler Service is running",

        "endpoints": ["POST /solve"]

    })



@app.route('/solve', methods=['POST'])

def solve_timetable():

    data = request.json

    

                                        

    teachers = data.get('teachers', [])

    slots = data.get('time_slots', [])

    rooms = data.get('classrooms', [])
    requirements = data.get('requirements', [])
    semester = data.get('semester', 'Default')
    occupied_slots = data.get('occupied_slots', []) # Incremental generation support
    compact = data.get('compact', True)
    max_slots_per_day = data.get('max_slots_per_day', 2) # Prevent subject bunching on one day



    model = cp_model.CpModel()

    x = {}



                                   

    for r_idx, req in enumerate(requirements):

        for s in range(len(slots)):

            for rm_idx, rm in enumerate(rooms):

                                                           

                                                                                       

                room_too_small = rm.get('capacity', 0) < req.get('group_size', 0)

                required_room_type = req.get('required_room_type')

                room_type_mismatch = bool(required_room_type) and rm.get('type') != required_room_type



                if room_too_small or room_type_mismatch:

                    x[r_idx, s, rm_idx] = model.NewConstant(0)

                else:

                    x[r_idx, s, rm_idx] = model.NewBoolVar(f'x_{r_idx}_{s}_{rm_idx}')



                              

                                                   

    for r_idx, req in enumerate(requirements):

        model.Add(sum(x[r_idx, s, rm] for s in range(len(slots)) for rm in range(len(rooms))) == req['slots_needed'])



                                    

    for t in teachers:

        for s in range(len(slots)):

            t_reqs = [ri for ri, r in enumerate(requirements) if r['teacher_id'] == t['id']]

            if t_reqs:

                model.Add(sum(x[ri, s, rm] for ri in t_reqs for rm in range(len(rooms))) <= 1)



                                 

    for rm_idx in range(len(rooms)):
        for s in range(len(slots)):
            # Check if this room-slot is occupied by another department/selection
            is_occupied = any(
                occ['time_slot_id'] == slots[s]['id'] and 
                occ['classroom_id'] == rooms[rm_idx]['id'] 
                for occ in occupied_slots
            )
            if is_occupied:
                # Room is taken, no requirement can use it
                for ri in range(len(requirements)):
                    model.Add(x[ri, s, rm_idx] == 0)
            else:
                model.Add(sum(x[ri, s, rm_idx] for ri in range(len(requirements))) <= 1)
                
    # Teachers and Groups avoid their existing non-schedulable slots too
    for occ in occupied_slots:
        s_idx_list = [i for i, slt in enumerate(slots) if slt['id'] == occ['time_slot_id']]
        if not s_idx_list: continue
        s_idx = s_idx_list[0]
        
        # Block this teacher at this time if they have a slot elsewhere
        t_reqs = [ri for ri, r in enumerate(requirements) if r['teacher_id'] == occ['teacher_id']]
        for ri in t_reqs:
            for rm in range(len(rooms)):
                model.Add(x[ri, s_idx, rm] == 0)
        
        # Block this student group at this time if they have a slot elsewhere
        g_reqs = [ri for ri, r in enumerate(requirements) if r['student_group'] == occ['student_group']]
        for ri in g_reqs:
            for rm in range(len(rooms)):
                model.Add(x[ri, s_idx, rm] == 0)



                                          

    groups = list(set(r['student_group'] for r in requirements))

    for g in groups:

        for s in range(len(slots)):

            g_reqs = [ri for ri, r in enumerate(requirements) if r['student_group'] == g]
            model.Add(sum(x[ri, s, rm] for ri in g_reqs for rm in range(len(rooms))) <= 1)

    # Hard Constraint: Daily limit per subject per day
    # Groups subjects by day and ensures no group has too much of one subject in a day
    days = sorted(list(set(slot['day_of_week'] for slot in slots)))
    for req_idx, req in enumerate(requirements):
        for d in days:
            # All slots belonging to day d
            d_slots = [s_idx for s_idx, s in enumerate(slots) if s['day_of_week'] == d]
            if d_slots:
                model.Add(sum(x[req_idx, s_idx, rm_idx] for s_idx in d_slots for rm_idx in range(len(rooms))) <= max_slots_per_day)

    # Constraint: Avoid consecutive slots for the same subject if possible
    # We add this as a preference or a soft constraint by penalizing it?
    # Actually, a hard constraint for no-back-to-back is often preferred.
    for req_idx, req in enumerate(requirements):
        for d in days:
            d_slots = [s_idx for s_idx, s in enumerate(slots) if s['day_of_week'] == d]
            # Must be sorted to check adjacency
            d_slots.sort()
            for i in range(len(d_slots) - 1):
                s1 = d_slots[i]
                s2 = d_slots[i+1]
                # If they are consecutive in time...
                # Check if s2.start == s1.end (approximately)
                # But for simplicity, we can just say d_slots[i] and d_slots[i+1] shouldn't both be the same subject
                model.Add(sum(x[req_idx, s1, rm] for rm in range(len(rooms))) + 
                          sum(x[req_idx, s2, rm] for rm in range(len(rooms))) <= 1)



                                                    

                                                                  

    total_satisfaction = []

    for r_idx, req in enumerate(requirements):

        teacher_id = req['teacher_id']

        preferred_slots = next((t.get('preferred_slots', []) for t in teachers if t['id'] == teacher_id), [])

        

        for s_idx, slot in enumerate(slots):
            # Base preference weight
            pref_weight = 10 if slot['id'] in preferred_slots else 1
            
            # Compactness weight: favor earlier slots in the week/day
            # By adding a small descending weight based on slot index, 
            # the solver will prefer to fill earlier slots first.
            compact_weight = (len(slots) - s_idx) if compact else 0
            
            final_weight = pref_weight + compact_weight
            
            for rm_idx in range(len(rooms)):
                # Room variety weight: use hash of requirement + room to distribute classes
                # BUT we also want Room Continuity for student groups (Home Room)
                # Strategy: For a given Student Group, give one specific room a higher preference weight.
                group_hash = hash(req['student_group'])
                preferred_room_idx = group_hash % len(rooms)
                
                # If this room is the group's "Home Room", give it a bonus
                home_room_bonus = 20 if rm_idx == preferred_room_idx else 0
                
                room_variety = (req_idx + rm_idx) % len(rooms)
                total_satisfaction.append(x[req_idx, s_idx, rm_idx] * (final_weight * 10 + room_variety + home_room_bonus))



    model.Maximize(cp_model.LinearExpr.Sum(total_satisfaction))



                    

    solver = cp_model.CpSolver()

    solver.parameters.max_time_in_seconds = 10.0               

    status = solver.Solve(model)



                              

    if status in (cp_model.OPTIMAL, cp_model.FEASIBLE):

        schedule = []

        for r_idx, req in enumerate(requirements):

            for s in range(len(slots)):

                for rm_idx, rm in enumerate(rooms):

                    if solver.Value(x[r_idx, s, rm_idx]):

                        schedule.append({

                            "teacher_id": req['teacher_id'],

                            "subject_id": req['subject_id'],

                            "classroom_id": rm['id'],

                            "time_slot_id": slots[s]['id'],

                            "student_group": req['student_group'],

                            "semester": semester

                        })

        return jsonify({

            "success": True, 

            "status": solver.StatusName(status),

            "schedule": schedule

        })

    else:

        return jsonify({"success": False, "message": "No solution found meeting all hard constraints"}), 422



if __name__ == '__main__':

    app.run(port=8000)

