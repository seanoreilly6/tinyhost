"""Makes the free downloads in sites/seansolves.com/files. Run: python3 src/seansolves/files.py"""
import json, pathlib
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent.parent / "sites/seansolves.com/files"
HEAD, NOTE = PatternFill("solid", fgColor="21483D"), Font(italic=True, color="555555")

def sheet(wb, title, note, cols, rows, choices=None, blank=0):
    """cols: [(heading, width)]; choices: {column number: "A,B,C"}; blank: empty rows ready to fill in."""
    ws = wb.active if wb.active.title == "Sheet" else wb.create_sheet()
    ws.title = title
    ws["A1"], ws["A1"].font = title, Font(bold=True, size=15)
    ws["A2"], ws["A2"].font = note, NOTE
    for i, (h, w) in enumerate(cols, 1):
        c = ws.cell(4, i, h); c.font, c.fill = Font(bold=True, color="FFFFFF"), HEAD
        ws.column_dimensions[c.column_letter].width = w
    for r, row in enumerate(rows, 5):
        for i, v in enumerate(row, 1):
            ws.cell(r, i, v).alignment = Alignment(wrap_text=True, vertical="top")
    last = 4 + len(rows) + blank
    for i, opts in (choices or {}).items():
        dv = DataValidation(type="list", formula1=f'"{opts}"', allow_blank=True)
        ws.add_data_validation(dv); L = ws.cell(4, i).column_letter; dv.add(f"{L}5:{L}{max(last, 5)}")
    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:{ws.cell(4, len(cols)).column_letter}{max(last, 5)}"
    return ws

def save(wb, name):
    OUT.mkdir(exist_ok=True); wb.save(OUT / name); print(name)

STATUS = "Not started,In progress,Waiting on someone,Done,Does not apply"

wb = Workbook()
reqs = json.loads((HERE / "requirements.json").read_text())
sheet(wb, "Compliance plan", "A starting point, not legal advice. Open each official source and confirm the current date before you rely on it.",
      [("Area", 16), ("Requirement", 48), ("What to do", 48), ("Our deadline", 14), ("Who has it", 16), ("Backup person", 16), ("Status", 18), ("Where the proof is saved", 28), ("Official source", 34), ("Link", 40), ("Source last checked", 14)],
      [(r["area"], r["title"], r["action"], None, None, None, "Not started", None, r["source"], r["url"], r["checked"]) for r in sorted(reqs, key=lambda r: ["Parental Choice", "SNSP", "School meals", "Other"].index(r["area"]))], {7: STATUS})
save(wb, "wisconsin-private-school-compliance-planner.xlsx")

wb = Workbook()
ws = sheet(wb, "Follow-up", "One row per student. The next step fills in from the days absent and the steps on the second tab.",
      [("Student", 22), ("Grade", 8), ("Days absent", 12), ("Next step", 30), ("Who is reaching out", 20), ("Last contact", 14), ("How", 14), ("What we learned", 40), ("What we will try", 34), ("Check back on", 14)], [], {7: "Call,Text,Email,Letter,In person"}, 60)
for r in range(5, 65):
    ws.cell(r, 4, f'=IF(C{r}="","",IFERROR(VLOOKUP(C{r},Steps!$A$5:$B$9,2,TRUE),"Keep an eye out"))')
sheet(wb, "Steps", "Change these to match your school's policy.", [("At this many days", 18), ("Do this", 44)],
      [(0, "Keep an eye out"), (3, "Friendly call home"), (5, "Letter or email home"), (10, "Meet with the family"), (15, "Attendance plan with support")])
save(wb, "attendance-follow-up-tracker.xlsx")

wb = Workbook()
sheet(wb, "New families", "From enrolled to feeling at home. Copy the list for each family, or add a column per family.",
      [("When", 20), ("Step", 52), ("Who", 18), ("Done", 10), ("Notes", 36)],
      [("The week they enroll", s, None, None, None) for s in ("Personal welcome call from someone they've met", "One email with every key date and form", "Ask how the family prefers to be reached, and in which language", "Collect records from the last school")] +
      [("Before school starts", s, None, None, None) for s in ("Pair them with a current family", "Tour that ends in their child's classroom", "Transportation, lunch and uniform questions answered", "Medical and pickup forms complete", "Student meets one adult they can go to")] +
      [("First two weeks", s, None, None, None) for s in ("Teacher shares one good thing with home", "Check that logins and messages are working", "Invite them to one event, by name")] +
      [("By day 45", s, None, None, None) for s in ("Call and ask: what has surprised you?", "Check attendance and grades for early signs", "Fix one thing they mention, and tell them you did")], {4: "Yes,Not yet"})
save(wb, "new-family-onboarding-checklist.xlsx")

wb = Workbook()
ws = sheet(wb, "Admissions funnel", "Type your numbers in column B. The numbers shown are made up.",
      [("Step", 30), ("Families", 12), ("Moved on from the step before", 28), ("Of everyone who asked", 22)],
      [("Asked about the school", 200), ("Visited or toured", 120), ("Applied", 80), ("Accepted", 70), ("Enrolled", 56), ("Here on the first day", 52)])
for r in range(5, 11):
    ws.cell(r, 4, f"=IF($B$5=0,\"\",B{r}/$B$5)").number_format = "0%"
    if r > 5: ws.cell(r, 3, f"=IF(B{r-1}=0,\"\",B{r}/B{r-1})").number_format = "0%"
ws["A12"] = "Look for the smallest number in column C. That's the step to fix first."
save(wb, "admissions-funnel-calculator.xlsx")

wb = Workbook()
sheet(wb, "Evaluation plan", "Fill this in before you write a single survey question.", [("Question", 48), ("Our answer", 60), ("Example (made up)", 60)],
      [("Who is this for?", None, "Families in two zip codes who run short on food"), ("What do we do?", None, "Weekly groceries and home delivery"),
       ("What should change for them?", None, "They worry less about running out of food"), ("How would we notice it?", None, "How often they worried in the last month"),
       ("What else could cause that change?", None, "Benefits went up. A new job. The season."), ("Who can we compare with?", None, "Families on the waiting list, if they agree"),
       ("Who might we miss if we only ask who shows up?", None, "People who stopped coming"), ("What is the least we can ask?", None, "Six questions, five minutes"),
       ("What will we do differently depending on the answer?", None, "If evenings are the problem, move one pickup"), ("Who sees the answers, and how do we protect them?", None, "Two staff. No names on the surveys.")])
save(wb, "nonprofit-evaluation-worksheet.xlsx")

wb = Workbook()
sheet(wb, "Numbers worth watching", "Pick five to start. A number nobody acts on isn't worth collecting.", [("Area", 18), ("Number", 40), ("How to count it", 52), ("How often", 14), ("What to ask when it moves", 50), ("Who owns it", 16)],
      [("Students", "Attendance rate", "Days attended ÷ days enrolled", "Weekly", "Which grades or homerooms, and which students?", None), ("Students", "Students missing 10% or more", "Days absent ÷ days enrolled is 10% or higher", "Weekly", "Who has talked with each family?", None),
       ("Students", "Students growing at least a year", "Students who met their growth target ÷ students tested", "Each test", "Where is it working, and what are they doing?", None), ("Students", "Concerns with nobody following up", "Open concerns without a named adult", "Weekly", "Who can take this one today?", None),
       ("Families", "Families who come back", "Returning students ÷ students who could return", "Yearly, by month", "What do families who leave tell us?", None), ("Families", "Inquiry to enrolled", "Enrolled ÷ asked about the school", "Monthly", "Which step loses the most families?", None),
       ("Staff", "Staff who come back", "Returning staff ÷ staff who could return", "Yearly", "What would have made the difference?", None), ("Staff", "Days to fill a job", "Offer accepted date − posted date", "Per job", "Where do people wait on us?", None),
       ("Operations", "Requirements done on time", "Done by the deadline ÷ due so far", "Monthly", "Is one person holding too much?", None), ("Operations", "Budget used", "Spent ÷ budget, beside share of the year gone", "Monthly", "Is this early spending or overspending?", None)])
save(wb, "school-leadership-numbers.xlsx")

# A form in the standard XLSForm layout (survey, choices, settings), as Groundtruth exports it.
wb = Workbook(); ws = wb.active; ws.title = "survey"
often = [("often", f"o{i}", l) for i, l in enumerate(("Never", "Rarely", "Sometimes", "Often", "Always"))]
for row in [("type", "name", "label", "hint", "required"), ("select_one length", "q1", "How long have you been coming to the pantry?", "", "yes"), ("select_one often", "q2", "In the last month, how often did you worry that food would run out?", "", "yes"),
            ("select_one often", "q3", "Before you started coming, how often did you worry about that?", "", "yes"), ("select_one yn", "q4", "In the last month, did you put off a bill to buy food?", "", "yes"), ("integer", "q5", "How many people do you shop for?", "", ""),
            ("text", "q6", "In your own words, what has changed for you, if anything?", "There is no right answer. Be honest, including if nothing changed.", "")]: ws.append(row)
ws = wb.create_sheet("choices")
for row in [("list_name", "name", "label"), ("length", "l0", "Less than a month"), ("length", "l1", "1 to 6 months"), ("length", "l2", "More than 6 months"), *often, ("yn", "y", "Yes"), ("yn", "n", "No"), ("yn", "u", "Not sure")]: ws.append(row)
ws = wb.create_sheet("settings"); ws.append(("form_title", "form_id")); ws.append(("Neighborhood food pantry (sample)", "pantry_sample"))
save(wb, "groundtruth-sample-survey-xlsform.xlsx")
