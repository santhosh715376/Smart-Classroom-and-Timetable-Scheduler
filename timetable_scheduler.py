import sys

from ortools.sat.python import cp_model



def solve_timetable():

                

                                                    

    num_days = 2

    num_time_slots = 5

    slots = range(num_days * num_time_slots)



                                                                                

    teachers = [

        {"id": 0, "name": "Dr. Smith", "unavailable_slots": [0, 1]}, 

        {"id": 1, "name": "Prof. Jones", "unavailable_slots": [8, 9]}

    ]



           

    rooms = [

        {"id": 0, "name": "Room 101"},

        {"id": 1, "name": "Room 102"}

    ]



                    

    groups = ["CS-A", "CS-B"]



                                                                              

    requirements = [

        {"group": 0, "teacher": 0, "slots": 4, "subject": "Data Structures"},

        {"group": 1, "teacher": 1, "slots": 3, "subject": "Calculus I"},

        {"group": 0, "teacher": 1, "slots": 3, "subject": "Linear Algebra"},

        {"group": 1, "teacher": 0, "slots": 2, "subject": "Discrete Math"},

    ]



                             

    model = cp_model.CpModel()



                  

                                                                                                       

    x = {}

    for r_idx, req in enumerate(requirements):

        for s in slots:

            for rm in range(len(rooms)):

                x[r_idx, s, rm] = model.NewBoolVar(f'x_{r_idx}_{s}_{rm}')



                    



                                                                                    

    for r_idx, req in enumerate(requirements):

        model.Add(sum(x[r_idx, s, rm] for s in slots for rm in range(len(rooms))) == req['slots'])



                                      

                                                                                                      

    for t_idx in range(len(teachers)):

        for s in slots:

            reqs_for_teacher = [r_idx for r_idx, req in enumerate(requirements) if req['teacher'] == t_idx]

            model.Add(sum(x[r_idx, s, rm] for r_idx in reqs_for_teacher for rm in range(len(rooms))) <= 1)



                                   

                                                                                         

    for rm in range(len(rooms)):

        for s in slots:

            model.Add(sum(x[r_idx, s, rm] for r_idx in range(len(requirements))) <= 1)



                                            

                                                                                                    

    for g_idx in range(len(groups)):

        for s in slots:

            reqs_for_group = [r_idx for r_idx, req in enumerate(requirements) if req['group'] == g_idx]

            model.Add(sum(x[r_idx, s, rm] for r_idx in reqs_for_group for rm in range(len(rooms))) <= 1)



                                        

                                                                                            

    for t_idx, teacher in enumerate(teachers):

        for s in teacher['unavailable_slots']:

            reqs_for_teacher = [r_idx for r_idx, req in enumerate(requirements) if req['teacher'] == t_idx]

            for r_idx in reqs_for_teacher:

                for rm in range(len(rooms)):

                    model.Add(x[r_idx, s, rm] == 0)



               

    solver = cp_model.CpSolver()

                           

    solver.parameters.log_search_progress = False                                

    status = solver.Solve(model)



                          

    if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:

        print(f"Status: {solver.StatusName(status)}\n")

        

                                                  

        timetable_grid = [[None for _ in range(len(rooms))] for _ in range(len(slots))]

        

        for r_idx, req in enumerate(requirements):

            for s in slots:

                for rm in range(len(rooms)):

                    if solver.Value(x[r_idx, s, rm]):

                        day = s // num_time_slots

                        time = s % num_time_slots

                        timetable_grid[s][rm] = {

                            "Subject": req['subject'],

                            "Group": groups[req['group']],

                            "Teacher": teachers[req['teacher']]['name'],

                            "Day": day,

                            "Time": time

                        }



                     

        header = f"{'SlotID':<8} | {'Room 101':<40} | {'Room 102':<40}"

        print(header)

        print("-" * len(header))

        

        for s in slots:

            r1 = timetable_grid[s][0]

            r2 = timetable_grid[s][1]

            

            def fmt(entry):

                if entry: return f"{entry['Subject']} ({entry['Group']}) - {entry['Teacher']}"

                return "FREE"



            print(f"{s:<8} | {fmt(r1):<40} | {fmt(r2):<40}")

            

    else:

        print("Status: FAILED (No solution found meeting all constraints)")



if __name__ == '__main__':

    solve_timetable()

