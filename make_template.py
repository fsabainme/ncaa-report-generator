import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
ET.register_namespace("w", ns)

source = Path("OLD COURSE REPORT.docx")
destination = Path("assets") / "COURSE_REPORT_TEMPLATE.docx"

with zipfile.ZipFile(source, "r") as archive:
    files = {name: archive.read(name) for name in archive.namelist()}

root = ET.fromstring(files["word/document.xml"])
tables = root.findall(".//{%s}tbl" % ns)

def replace_in_node(table_index, row, column, old, new):
    table = tables[table_index]
    rows = table.findall("./{%s}tr" % ns)
    cells = rows[row].findall("./{%s}tc" % ns)
    for node in cells[column].findall(".//{%s}t" % ns):
        if old in (node.text or ""):
            node.text = (node.text or "").replace(old, new)
            return

def replace_whole_cell(table_index, row, column, replacement):
    table = tables[table_index]
    row_node = table.findall("./{%s}tr" % ns)[row]
    cell = row_node.findall("./{%s}tc" % ns)[column]
    nodes = cell.findall(".//{%s}t" % ns)
    if nodes:
        nodes[0].text = replacement
        for node in nodes[1:]:
            node.text = ""
        return
    paragraphs = cell.findall(".//{%s}p" % ns)
    if paragraphs:
        run = ET.SubElement(paragraphs[0], "{%s}r" % ns)
        text = ET.SubElement(run, "{%s}t" % ns)
        text.text = replacement

# Course metadata
metadata = [
    (0, 0, "Numerical Analysis .", "{{COURSE_TITLE}}"),
    (0, 1, "MATH4 2 1.", "{{COURSE_CODE}}"),
    (1, 0, "Mathematics", "{{DEPARTMENT}}"),
    (1, 1, "Bachelor�s Degree.", "{{PROGRAM}}"),
    (2, 0, "Faculty of Science.", "{{COLLEGE}}"),
    (3, 0, "King Abdulaziz University.", "{{INSTITUTION}}"),
    (4, 0, "2026.", "{{ACADEMIC_YEAR}}"),
    (4, 1, "Second", "{{SEMESTER}}"),
    (5, 0, "Dr.  M ,  Dr.   Alamoudi", "{{INSTRUCTOR}}"),
    (5, 1, "M , A", "{{COORDINATOR}}"),
    (6, 0, "Main campus               branch   ?", "{{LOCATION}}"),
    (6, 1, "2", "{{SECTION_COUNT}}"),
]
for row, column, old, new in metadata:
    replace_in_node(0, row, column, old, new)

# Replace metadata cells as complete values so split Word XML text nodes cannot block export.
replace_whole_cell(0, 0, 0, "Course Title : {{COURSE_TITLE}}")
replace_whole_cell(0, 0, 1, "Course Code : {{COURSE_CODE}}")
replace_whole_cell(0, 1, 0, "Department : {{DEPARTMENT}}")
replace_whole_cell(0, 1, 1, "Program : {{PROGRAM}}")
replace_whole_cell(0, 2, 0, "College : {{COLLEGE}}")
replace_whole_cell(0, 3, 0, "Institution : {{INSTITUTION}}")
replace_whole_cell(0, 4, 0, "Academic Year : {{ACADEMIC_YEAR}}")
replace_whole_cell(0, 4, 1, "Semester : {{SEMESTER}}")
replace_whole_cell(0, 5, 0, "Course Instructor : {{INSTRUCTOR}}")
replace_whole_cell(0, 5, 1, "Course Coordinator : {{COORDINATOR}}")
replace_whole_cell(0, 6, 0, "Location : {{LOCATION}}")
replace_whole_cell(0, 6, 1, "Number of Section (s) : {{SECTION_COUNT}}")

replace_in_node(0, 7, 0, "8  (Boys)+ 1 6  (Girls) =2 4",
                 "{{BOYS_START}} (Boys) + {{GIRLS_START}} (Girls) = {{STUDENTS_START}}")
replace_whole_cell(0, 7, 0, "Number of Students (Starting the Course) : {{BOYS_START}} (Boys) + {{GIRLS_START}} (Girls) = {{STUDENTS_START}}")
replace_in_node(0, 8, 0, "6  (Boys)+ 1 4  (Girls) = 20",
                 "{{BOYS_COMPLETE}} (Boys) + {{GIRLS_COMPLETE}} (Girls) = {{STUDENTS_COMPLETE}}")
replace_whole_cell(0, 8, 0, "Number of Students (Completed the Course) : {{BOYS_COMPLETE}} (Boys) + {{GIRLS_COMPLETE}} (Girls) = {{STUDENTS_COMPLETE}}")
replace_in_node(0, 9, 0, "10-06-2026.", "{{REPORT_DATE}}")
replace_whole_cell(0, 9, 0, "Report Date : {{REPORT_DATE}}")

# Grade tables
grade_tables = [
    (1, "ALL", ["6","3","2","1","2","2","1","2","0","0","0","0","19","0","1"],
     ["31.6","15.7","10.5","5.3","10.5","10.5","5.3","10.5","0","0","0","0","95","0","5"]),
    (2, "MALE", ["0","0","0","0","0","2","1","3","2","0","0","0","6","2","0"],
     ["0","0","0","0","0","25","12.5","37.5","25","0","0","0","75","25","0"]),
    (3, "FEMALE", ["5","1","0","1","1","2","0","2","1","0","0","1","12","1","2"],
     ["31.25%","6.25%","0.00%","6.25%","6.25%","12.50%","0.00%","12.50%","12.50%","0","0","18.75%","75.00%","6.25%","12.50%"]),
]
for table_index, prefix, counts, percents in grade_tables:
    for index, value in enumerate(counts):
        replace_in_node(table_index, 2, index + 1, value, "{{%s_COUNT_%d}}" % (prefix, index))
    for index, value in enumerate(percents):
        replace_in_node(table_index, 3, index + 1, value, "{{%s_PERCENT_%d}}" % (prefix, index))

# Comment and recommendations
replace_whole_cell(4, 0, 0, "{{GRADE_COMMENT}}")
replace_whole_cell(6, 0, 0, "{{MALE_RECOMMENDATIONS}}")
replace_whole_cell(8, 0, 0, "{{FEMALE_RECOMMENDATIONS}}")

# CLO tables
male_rows = [3, 4, 7, 8, 9, 10, 11, 12, 14]
female_rows = [3, 4, 7, 8, 9, 10, 11, 12, 14]
male_fields = {
    3: ("1.1","K1","Quiz -1","7 0%","45 %"),
    4: ("1.2","K1","Quiz-1","7 0%","45%"),
    7: ("2.1","S3","Mid Exam","7 0%","67%"),
    8: ("2.2","S3","Mid Exam","7 0%","67%"),
    9: ("2.3","S3","Assignment","7 0%","65%"),
    10: ("2.4","S3","Final Exam","70%","55%"),
    11: ("2.5","S3","Final Exam","70%","55%"),
    12: ("2.6","S4","Practical Assignment","70%","60%"),
    14: ("3.1","V2","Viva","70%","60%"),
}
female_fields = {
    3: ("1.1","K1","Quiz-1","7 0%","50 %"),
    4: ("1.2","K1","Quiz-1","7 0%","50 %"),
    7: ("2.1","S3","Mid Exam","7 0%","68 %"),
    8: ("2.2","S3","Mid Exam","7 0%","68 %"),
    9: ("2.3","S3","Assignment","7 0%","67 %"),
    10: ("2.4","S3","Final Exam","70%","58 %"),
    11: ("2.5","S3","Final Exam","70%","58 %"),
    12: ("2.6","S4","Practical Assignment","70%","62 %"),
    14: ("3.1","V2","Viva","70%","62 %"),
}

for table_index, prefix, rows, fields in [
    (5, "MALE", male_rows, male_fields),
    (7, "FEMALE", female_rows, female_fields),
]:
    for row in rows:
        clo, plo, method, target, actual = fields[row]
        replace_whole_cell(table_index, row, 1, "{{%s_DESC_%s}}" % (prefix, clo))
        replace_whole_cell(table_index, row, 2, "{{%s_PLO_%s}}" % (prefix, clo))
        replace_whole_cell(table_index, row, 3, "{{%s_METHOD_%s}}" % (prefix, clo))
        replace_whole_cell(table_index, row, 4, "{{%s_TARGET_%s}}" % (prefix, clo))
        replace_whole_cell(table_index, row, 5, "{{%s_ACTUAL_%s}}" % (prefix, clo))
        replace_whole_cell(table_index, row, 6, "{{%s_CLO_COMMENT_%s}}" % (prefix, clo))

# Remaining sections
replace_whole_cell(10, 1, 0, "{{PRIOR_ACTION}}")
replace_whole_cell(10, 1, 1, "{{PRIOR_ACHIEVEMENT}}")
replace_whole_cell(10, 1, 2, "{{PRIOR_COMMENT}}")
replace_whole_cell(11, 0, 0, "{{EVALUATION_COMMENTS}}")
replace_whole_cell(9, 1, 0, "{{TOPIC_NOT_COVERED}}")
replace_whole_cell(9, 1, 1, "{{TOPIC_REASON}}")
replace_whole_cell(9, 1, 2, "{{TOPIC_IMPACT}}")
replace_whole_cell(9, 1, 3, "{{TOPIC_ACTION}}")
replace_whole_cell(12, 2, 0, "{{IMPROVEMENT_REC_1}}")
replace_whole_cell(12, 3, 0, "{{IMPROVEMENT_REC_2}}")

# Title page
for node in root.findall(".//{%s}t" % ns):
    text = node.text or ""
    if "Course Report" in text:
        node.text = text.replace("Course Report", "{{REPORT_TITLE}}")
    if "(Bachelor)" in text:
        node.text = text.replace("(Bachelor)", "({{PROGRAM}})")

files["word/document.xml"] = ET.tostring(root, encoding="utf-8", xml_declaration=True)

destination.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(destination, "w", zipfile.ZIP_DEFLATED) as archive:
    for name, data in files.items():
        archive.writestr(name, data)

print(destination)
