const gradeLabels = ["A+", "A", "B+", "B", "C+", "C", "D+", "D", "F", "Denied Entry", "In Progress", "Incomplete", "Pass", "Fail", "Withdrawn"];

const gradeDefaults = {
  ALL: {
    count: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    percent: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  MALE: {
    count: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    percent: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  },
  FEMALE: {
    count: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    percent: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  }
};

const cloDefaults = {
  MALE: [
    ["1.1","K1","Quiz-1","70%","0%","Knowledge and understanding outcome","Add the assessment result comment."],
    ["1.2","K1","Quiz-1","70%","0%","Knowledge and understanding outcome","Add the assessment result comment."],
    ["2.1","S3","Mid Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.2","S3","Mid Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.3","S3","Assignment","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.4","S3","Final Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.5","S3","Final Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.6","S4","Practical Assignment","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["3.1","V2","Viva","70%","60%","Group discussion and management","The target was achieved to a satisfactory extent."]
  ],
  FEMALE: [
    ["1.1","K1","Quiz-1","70%","0%","Knowledge and understanding outcome","Add the assessment result comment."],
    ["1.2","K1","Quiz-1","70%","0%","Knowledge and understanding outcome","Add the assessment result comment."],
    ["2.1","S3","Mid Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.2","S3","Mid Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.3","S3","Assignment","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.4","S3","Final Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.5","S3","Final Exam","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["2.6","S4","Practical Assignment","70%","0%","Skill-based course outcome","Add the assessment result comment."],
    ["3.1","V2","Viva","70%","62%","Group discussion and management","The target was achieved to a satisfactory extent."]
  ]
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
  })[character]);
}

function escapeXml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&apos;"
  })[character]);
}

function buildGradeInputs() {
  const container = document.getElementById("grade-inputs");
  container.innerHTML = Object.keys(gradeDefaults).map(prefix => `
    <div class="grade-group">
      <h3>${prefix.charAt(0) + prefix.slice(1).toLowerCase()} section</h3>
      <div class="grade-row">
        ${gradeLabels.map((label, index) => `
          <label>${label}<input name="${prefix}_COUNT_${index}" type="number" value="${gradeDefaults[prefix].count[index]}"></label>
        `).join("")}
      </div>
      <label class="wide">Percentages</label>
      <div class="grade-row">
        ${gradeLabels.map((label, index) => `
          <label>${label}<input name="${prefix}_PERCENT_${index}" type="number" step="0.01" value="${gradeDefaults[prefix].percent[index]}"></label>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function buildCloInputs() {
  ["MALE","FEMALE"].forEach(prefix => {
    const container = document.getElementById(prefix.toLowerCase() + "-clo-inputs");
    container.innerHTML = cloDefaults[prefix].map(row => `
      <div class="clo-row">
        <label>CLO<input name="${prefix}_CLO_${row[0]}" value="${row[0]}" readonly></label>
        <label>PLO<input name="${prefix}_PLO_${row[0]}" value="${row[1]}"></label>
        <label>Method<input name="${prefix}_METHOD_${row[0]}" value="${row[2]}"></label>
        <label>Target<input name="${prefix}_TARGET_${row[0]}" value="${row[3]}"></label>
        <label>Actual<input name="${prefix}_ACTUAL_${row[0]}" value="${row[4]}"></label>
        <label>Description<input name="${prefix}_DESC_${row[0]}" value="${escapeHtml(row[5])}"></label>
      </div>
      <label class="wide">Comment — CLO ${row[0]}<textarea name="${prefix}_CLO_COMMENT_${row[0]}" rows="2">${escapeHtml(row[6])}</textarea></label>
    `).join("");
  });
}

buildGradeInputs();
buildCloInputs();

const normalizedHeader = value => String(value ?? "")
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "_")
  .replace(/^_|_$/g, "");

function setNamedValue(name, value) {
  if (value === undefined || value === null || value === "") return;
  const field = form?.elements?.namedItem(name);
  if (field) field.value = String(value);
}

function sheetRows(workbook, name) {
  const sheet = workbook.Sheets[name] || workbook.Sheets[workbook.SheetNames?.[0]];
  return sheet ? XLSX.utils.sheet_to_json(sheet, { defval:"" }) : [];
}

function firstMatching(row, names) {
  const rowKeys = Object.keys(row);
  for (const name of names) {
    const normalized = normalizedHeader(name);
    const key = rowKeys.find(item => normalizedHeader(item) === normalized);
    if (key !== undefined) return row[key];
  }
  return "";
}

function applyCourseRows(workbook) {
  const rows = sheetRows(workbook, "Course");
  if (!rows.length) return 0;
  const row = rows[0];
  const courseMap = [
    ["COURSE_TITLE",["Course Title","course_title","title"]],
    ["COURSE_CODE",["Course Code","course_code","code"]],
    ["DEPARTMENT",["Department","department"]],
    ["PROGRAM",["Program","program"]],
    ["COLLEGE",["College","college"]],
    ["INSTITUTION",["Institution","institution"]],
    ["ACADEMIC_YEAR",["Academic Year","academic_year","year"]],
    ["SEMESTER",["Semester","semester"]],
    ["INSTRUCTOR",["Course Instructor","instructor"]],
    ["COORDINATOR",["Course Coordinator","coordinator"]],
    ["LOCATION",["Location","location"]],
    ["SECTION_COUNT",["Number of Sections","section_count","sections"]],
    ["BOYS_START",["Boys Starting","boys_start","boys"]],
    ["GIRLS_START",["Girls Starting","girls_start","girls"]],
    ["STUDENTS_START",["Students Starting","students_start","starting"]],
    ["BOYS_COMPLETE",["Boys Completed","boys_complete"]],
    ["GIRLS_COMPLETE",["Girls Completed","girls_complete"]],
    ["STUDENTS_COMPLETE",["Students Completed","students_complete","completed"]],
    ["REPORT_DATE",["Report Date","report_date","date"]]
  ];
  let count = 0;
  courseMap.forEach(([name, names]) => {
    const value = firstMatching(row, names);
    if (value !== "") {
      setNamedValue(name, value);
      count++;
    }
  });
  return count;
}

function applyGradeRows(workbook) {
  const rows = sheetRows(workbook, "Grades");
  if (!rows.length) return 0;
  let count = 0;
  rows.forEach(row => {
    const prefixValue = firstMatching(row, ["Section","section"]);
    const prefix = String(prefixValue || "").toUpperCase();
    if (!["ALL","MALE","FEMALE"].includes(prefix)) return;
    gradeLabels.forEach((label, index) => {
      const countValue = firstMatching(row, [`${label} Count`, `${label}_Count`, `${label} Number`, `${label}`]);
      const percentValue = firstMatching(row, [`${label} Percent`, `${label} Percentage`, `${label}%`]);
      if (countValue !== "") {
        setNamedValue(`${prefix}_COUNT_${index}`, countValue);
        count++;
      }
      if (percentValue !== "") {
        setNamedValue(`${prefix}_PERCENT_${index}`, percentValue);
        count++;
      }
    });
  });
  return count;
}

function applyCloRows(workbook) {
  const rows = sheetRows(workbook, "CLO");
  if (!rows.length) return 0;
  let count = 0;
  rows.forEach(row => {
    const section = String(firstMatching(row, ["Section","section"]) || "").toUpperCase();
    const prefix = section === "FEMALE" ? "FEMALE" : section === "MALE" ? "MALE" : "";
    const clo = String(firstMatching(row, ["CLO","clo","Outcome","outcome"]) || "").trim();
    if (!prefix || !clo) return;
    const plo = firstMatching(row, ["PLO","plo","Related PLO","related_plo"]);
    const method = firstMatching(row, ["Assessment Method","assessment_method","Method"]);
    const target = firstMatching(row, ["Target","target","Targeted Level","targeted_level"]);
    const actual = firstMatching(row, ["Actual","actual","Actual Level","actual_level"]);
    const description = firstMatching(row, ["Description","description","Outcome Description","outcome_description"]);
    const comment = firstMatching(row, ["Comment","comment","Assessment Comment","assessment_comment"]);

    let existing = cloDefaults[prefix].find(item => item[0] === clo);
    if (!existing) {
      existing = [clo,plo || "K1",method || "",target || "70%",actual || "0%",description || "",comment || ""];
      cloDefaults[prefix].push(existing);
    } else {
      if (plo !== "") existing[1] = plo;
      if (method !== "") existing[2] = method;
      if (target !== "") existing[3] = target;
      if (actual !== "") existing[4] = actual;
      if (description !== "") existing[5] = description;
      if (comment !== "") existing[6] = comment;
    }
    count++;
  });
  buildCloInputs();
  return count;
}

function applyPlanRows(workbook) {
  const rows = sheetRows(workbook, "Plan");
  if (!rows.length) return 0;
  const row = rows[0];
  const planMap = [
    ["GRADE_COMMENT",["Grade Comment","grade_comment"]],
    ["MALE_RECOMMENDATIONS",["Male Recommendations","male_recommendations"]],
    ["FEMALE_RECOMMENDATIONS",["Female Recommendations","female_recommendations"]],
    ["TOPIC_NOT_COVERED",["Topic Not Covered","topic_not_covered"]],
    ["TOPIC_REASON",["Topic Reason","topic_reason","Reason"]],
    ["TOPIC_IMPACT",["Topic Impact","topic_impact","Extent of Impact"]],
    ["TOPIC_ACTION",["Topic Action","topic_action","Compensating Action"]],
    ["PRIOR_ACTION",["Prior Action","prior_action"]],
    ["PRIOR_ACHIEVEMENT",["Prior Achievement","prior_achievement","Percentage of Achievement"]],
    ["PRIOR_COMMENT",["Prior Comment","prior_comment"]],
    ["EVALUATION_COMMENTS",["Evaluation Comments","evaluation_comments"]],
    ["IMPROVEMENT_REC_1",["Improvement Recommendation 1","improvement_rec_1"]],
    ["IMPROVEMENT_REC_2",["Improvement Recommendation 2","improvement_rec_2"]]
  ];
  let count = 0;
  planMap.forEach(([name,names]) => {
    const value = firstMatching(row,names);
    if (value !== "") {
      setNamedValue(name,value);
      count++;
    }
  });
  return count;
}

const form = document.getElementById("report-form");
const preview = document.getElementById("report-preview");

function getData() {
  const data = {};
  new FormData(form).forEach((value, key) => data[key] = value);
  return data;
}

function saveData() {
  const data = getData();
  localStorage.setItem("course-report-data", JSON.stringify(data));
}

function restoreData() {
  const saved = localStorage.getItem("course-report-data");
  if (!saved) return;
  try {
    const data = JSON.parse(saved);
    Object.entries(data).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (field) field.value = value;
    });
  } catch (_) {}
}

function percentage(value) {
  const text = String(value);
  return text.includes("%") ? text : text + "%";
}

function renderPreview() {
  const data = getData();
  const grades = ["ALL","MALE","FEMALE"].map(prefix => `
    <h3>${prefix === "ALL" ? "All sections" : prefix.charAt(0) + prefix.slice(1).toLowerCase() + " section"}</h3>
    <table class="grade-table">
      <thead><tr><th></th><th>Grades</th><th colspan="15">Status distributions</th></tr></thead>
      <tbody>
        <tr><td>Number of Students</td>${gradeLabels.map((_, i) => `<td>${escapeHtml(data[`${prefix}_COUNT_${i}`] || 0)}</td>`).join("")}</tr>
        <tr><td>Percentage</td>${gradeLabels.map((_, i) => `<td>${escapeHtml(data[`${prefix}_PERCENT_${i}`] || 0)}%</td>`).join("")}</tr>
      </tbody>
    </table>
  `).join("");

  const cloTable = prefix => `
    <h3>${prefix.charAt(0) + prefix.slice(1).toLowerCase()} section</h3>
    <table class="clo-table">
      <thead><tr><th>CLO</th><th>PLO</th><th>Assessment method</th><th>Target</th><th>Actual</th><th>Comment</th></tr></thead>
      <tbody>${cloDefaults[prefix].map(row => {
        const clo = row[0];
        return `<tr><td>${clo}</td><td>${escapeHtml(data[`${prefix}_PLO_${clo}`] || "")}</td><td>${escapeHtml(data[`${prefix}_METHOD_${clo}`] || "")}</td><td>${escapeHtml(data[`${prefix}_TARGET_${clo}`] || "")}</td><td>${escapeHtml(data[`${prefix}_ACTUAL_${clo}`] || "")}</td><td>${escapeHtml(data[`${prefix}_DESC_${clo}`] || "")}<br>${escapeHtml(data[`${prefix}_CLO_COMMENT_${clo}`] || "")}</td></tr>`;
      }).join("")}</tbody>
    </table>
  `;

  preview.innerHTML = `
    <section class="cover-page page-break">
      <img src="assets/image2.jpg" alt="Education and Training Evaluation Commission report cover">
      <div class="cover-page-main">
        <div class="cover-rule"></div>
        <h1>Course Report</h1>
        <p>(${escapeHtml(data.PROGRAM || "")})</p>
      </div>
    </section>
    <section class="report-page page-break">
      <h2>Course Information</h2>
      <table class="meta-table">
        <tr><td>Course Title</td><td>${escapeHtml(data.COURSE_TITLE)}</td><td>Course Code</td><td>${escapeHtml(data.COURSE_CODE)}</td></tr>
        <tr><td>Department</td><td>${escapeHtml(data.DEPARTMENT)}</td><td>Program</td><td>${escapeHtml(data.PROGRAM)}</td></tr>
        <tr><td>College</td><td>${escapeHtml(data.COLLEGE)}</td><td>Institution</td><td>${escapeHtml(data.INSTITUTION)}</td></tr>
        <tr><td>Academic Year</td><td>${escapeHtml(data.ACADEMIC_YEAR)}</td><td>Semester</td><td>${escapeHtml(data.SEMESTER)}</td></tr>
        <tr><td>Course Instructor</td><td>${escapeHtml(data.INSTRUCTOR)}</td><td>Course Coordinator</td><td>${escapeHtml(data.COORDINATOR)}</td></tr>
        <tr><td>Location</td><td>${escapeHtml(data.LOCATION)}</td><td>Number of Sections</td><td>${escapeHtml(data.SECTION_COUNT)}</td></tr>
        <tr><td>Students Starting</td><td colspan="3">${escapeHtml(data.BOYS_START)} Boys + ${escapeHtml(data.GIRLS_START)} Girls = ${escapeHtml(data.STUDENTS_START)}</td></tr>
        <tr><td>Students Completed</td><td colspan="3">${escapeHtml(data.BOYS_COMPLETE)} Boys + ${escapeHtml(data.GIRLS_COMPLETE)} Girls = ${escapeHtml(data.STUDENTS_COMPLETE)}</td></tr>
        <tr><td>Report Date</td><td colspan="3">${escapeHtml(data.REPORT_DATE)}</td></tr>
      </table>
    </section>
    <section class="report-page page-break">
      <h2>Table of Contents</h2>
      <ol class="toc">
        <li><span>A. Student Results</span><span>3</span></li>
        <li><span>B. Course Learning Outcomes</span><span>4</span></li>
        <li><span>C. Topics not Covered</span><span>8</span></li>
        <li><span>D. Improvement Actions from Last Offering</span><span>9</span></li>
        <li><span>E. Overall Student Evaluation</span><span>9</span></li>
        <li><span>F. Course Improvement Plan</span><span>9</span></li>
      </ol>
    </section>
    <section class="report-page page-break">
      <h2>A. Student Results</h2>
      <h3>1. Grade Distribution</h3>
      ${grades}
      <h3>2. Comment on Student Grades</h3>
      <p class="report-text">${escapeHtml(data.GRADE_COMMENT)}</p>
    </section>
    <section class="report-page page-break">
      <h2>B. Course Learning Outcomes</h2>
      <h3>1. Course Learning Outcomes Assessment Results</h3>
      ${cloTable("MALE")}
      ${cloTable("FEMALE")}
      <h3>2. Recommendations</h3>
      <p class="report-text"><strong>Male section:</strong> ${escapeHtml(data.MALE_RECOMMENDATIONS)}</p>
      <p class="report-text"><strong>Female section:</strong> ${escapeHtml(data.FEMALE_RECOMMENDATIONS)}</p>
    </section>
    <section class="report-page page-break">
      <h2>C. Topics not Covered</h2>
      <table class="topics-table">
        <thead><tr><th>Topic</th><th>Reason / Discrepancy</th><th>Extent of Impact</th><th>Compensating Action</th></tr></thead>
        <tbody><tr><td>${escapeHtml(data.TOPIC_NOT_COVERED)}</td><td>${escapeHtml(data.TOPIC_REASON)}</td><td>${escapeHtml(data.TOPIC_IMPACT)}</td><td>${escapeHtml(data.TOPIC_ACTION)}</td></tr></tbody>
      </table>
    </section>
    <section class="report-page page-break">
      <h2>D. Improvement Actions from Last Offering</h2>
      <table class="prior-table">
        <thead><tr><th>Action</th><th>Percentage of Achievement</th><th>Comments</th></tr></thead>
        <tbody><tr><td>${escapeHtml(data.PRIOR_ACTION)}</td><td>${escapeHtml(data.PRIOR_ACHIEVEMENT)}</td><td>${escapeHtml(data.PRIOR_COMMENT)}</td></tr></tbody>
      </table>
      <h2>E. Overall Student Evaluation and Comments</h2>
      <p class="report-text">${escapeHtml(data.EVALUATION_COMMENTS)}</p>
      <h2>F. Course Improvement Plan</h2>
      <table class="plan-table">
        <thead><tr><th>Recommendations</th><th>Actions</th><th>Needed Support</th></tr></thead>
        <tbody><tr><td>${escapeHtml(data.IMPROVEMENT_REC_1)}<br><br>${escapeHtml(data.IMPROVEMENT_REC_2)}</td><td></td><td></td></tr></tbody>
      </table>
    </section>
  `;
  saveData();
  document.getElementById("preview-status").textContent = "A4 · Portrait";
}

restoreData();
renderPreview();
form.addEventListener("input", renderPreview);

const workspace = document.querySelector(".workspace");
const previewToggle = document.getElementById("preview-toggle");
const previewToggleText = previewToggle.querySelector(".preview-toggle-text");
previewToggle.addEventListener("click", () => {
  const hidden = workspace.classList.toggle("preview-hidden");
  previewToggle.setAttribute("aria-expanded", String(!hidden));
  previewToggleText.textContent = hidden ? "Show preview" : "Hide preview";
  localStorage.setItem("course-report-preview-hidden", String(hidden));
});

if (localStorage.getItem("course-report-preview-hidden") === "true") {
  workspace.classList.add("preview-hidden");
  previewToggle.setAttribute("aria-expanded", "false");
  previewToggleText.textContent = "Show preview";
}

document.querySelectorAll(".step").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".step").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.target).scrollIntoView({ behavior:"smooth", block:"start" });
  });
});

function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.classList.add("show");
  setTimeout(() => element.classList.remove("show"), 2600);
}

window.downloadCourseTemplate = function () {
  toast("Preparing Excel template...");
  const workbook = XLSX.utils.book_new();

  const instructions = [
    ["Course Report Generator - Excel Import Instructions"],
    ["1. Use the Course sheet for course and institution information."],
    ["2. Use the Grades sheet for all, male, and female grade distributions."],
    ["3. Use the CLO sheet for one row per course learning outcome."],
    ["4. Use the Plan sheet for recommendations, topics, actions, and evaluation comments."],
    ["5. Keep the column headings unchanged. Blank cells will remain blank in the form."],
    ["6. After upload, review all generated fields before downloading Word or PDF."],
    ["Accepted file types: .xlsx, .xls, and .csv"],
  ];
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(instructions), "Instructions");

  const courseHeaders = [
    "Course Title","Course Code","Department","Program","College","Institution","Academic Year","Semester",
    "Course Instructor","Course Coordinator","Location","Number of Sections","Boys Starting","Girls Starting",
    "Students Starting","Boys Completed","Girls Completed","Students Completed","Report Date"
  ];
  const courseExample = [
    "Example Course","EXM101","Example Department","Bachelor's Degree","Example College","Example University",
    "2026","Second","Dr. Example Instructor","Dr. Example Coordinator","Main Campus","2",
    "12","18","30","11","17","28","24-12-2026"
  ];
  XLSX.utils.book_append_sheet(workbook,
    XLSX.utils.aoa_to_sheet([courseHeaders,courseExample]),
    "Course");

  const gradeHeaders = ["Section"];
  gradeLabels.forEach(label => gradeHeaders.push(`${label} Count`));
  gradeLabels.forEach(label => gradeHeaders.push(`${label} Percent`));
  const gradeRows = [
    gradeHeaders,
    ["ALL",...gradeLabels.map(() => 0),...gradeLabels.map(() => 0)],
    ["MALE",...gradeLabels.map(() => 0),...gradeLabels.map(() => 0)],
    ["FEMALE",...gradeLabels.map(() => 0),...gradeLabels.map(() => 0)]
  ];
  XLSX.utils.book_append_sheet(workbook,
    XLSX.utils.aoa_to_sheet(gradeRows),
    "Grades");

  const cloHeaders = ["Section","CLO","PLO","Assessment Method","Target","Actual","Description","Comment"];
  const cloRows = [
    ["MALE","1.1","K1","Quiz-1","70%","50%","Classify types of error","Example assessment comment"],
    ["MALE","1.2","K1","Quiz-1","70%","50%","Clarify the rate of convergence","Example assessment comment"],
    ["FEMALE","1.1","K1","Quiz-1","70%","55%","Classify types of error","Example assessment comment"],
    ["FEMALE","1.2","K1","Quiz-1","70%","55%","Clarify the rate of convergence","Example assessment comment"]
  ];
  XLSX.utils.book_append_sheet(workbook,
    XLSX.utils.aoa_to_sheet([cloHeaders,...cloRows]),
    "CLO");

  const planHeaders = [
    "Grade Comment","Male Recommendations","Female Recommendations","Topic Not Covered","Topic Reason",
    "Topic Impact","Topic Action","Prior Action","Prior Achievement","Prior Comment","Evaluation Comments",
    "Improvement Recommendation 1","Improvement Recommendation 2"
  ];
  const planExample = [
    "Add the student-grade comment",
    "Add male-section recommendations",
    "Add female-section recommendations",
    "None",
    "",
    "",
    "",
    "Add prior improvement action",
    "60%",
    "Add achievement comment",
    "No comments",
    "Add applied-topic improvement recommendation",
    "Add alternative assessment recommendation"
  ];
  XLSX.utils.book_append_sheet(workbook,
    XLSX.utils.aoa_to_sheet([planHeaders,planExample]),
    "Plan");

  try {
    XLSX.writeFile(workbook, "course-report-import-template.xlsx");
  } catch (error) {
    toast(error.message || "The Excel template could not be generated.");
    return;
  }
  toast("Excel template downloaded.");
};
document.getElementById("download-template").addEventListener("click", window.downloadCourseTemplate);

window.importCourseWorkbook = async function (event) {
  const file = event.target.files?.[0];
  if (!file) return;
  toast("Reading Excel workbook...");
  if (!window.XLSX) {
    toast("Excel reader could not load. Refresh and try again.");
    return;
  }
  try {
    const workbook = XLSX.read(await file.arrayBuffer(), { type:"array" });
    const courseCount = applyCourseRows(workbook);
    const gradeCount = applyGradeRows(workbook);
    const cloCount = applyCloRows(workbook);
    const planCount = applyPlanRows(workbook);
    renderPreview();
    toast(`Workbook loaded: ${courseCount + gradeCount + cloCount + planCount} fields imported. Review them before export.`);
  } catch (error) {
    toast(error.message || "The Excel file could not be read.");
  } finally {
    event.target.value = "";
  }
};
document.getElementById("excel-upload").addEventListener("change", window.importCourseWorkbook);

document.getElementById("print-pdf").addEventListener("click", () => {
  if (!window.html2pdf) {
    toast("Preparing PDF. Use the browser Save to PDF option.");
    window.print();
    return;
  }
  toast("Preparing PDF download...");
  const data = getData();
  const options = {
    margin: [0, 0, 0, 0],
    filename: `${data.COURSE_CODE || "COURSE"}_Course_Report.pdf`,
    image: { type:"jpeg", quality:0.98 },
    html2canvas: { scale:2, useCORS:true, backgroundColor:"#ffffff" },
    jsPDF: { unit:"mm", format:"a4", orientation:"portrait" }
  };
  html2pdf().set(options).from(preview).save().then(() => toast("PDF report downloaded."));
});

document.getElementById("export-word").addEventListener("click", async () => {
  const data = getData();
  toast("Generating the Word report...");
  try {
    const response = await fetch("assets/COURSE_REPORT_TEMPLATE.docx");
    if (!response.ok) throw new Error("Template could not be loaded.");
    const zip = await JSZip.loadAsync(await response.arrayBuffer());
    const documentPath = "word/document.xml";
    let xml = await zip.file(documentPath).async("string");

    Object.entries(data).forEach(([key, value]) => {
      xml = xml.split(`{{${key}}}`).join(escapeXml(value));
    });

    for (const prefix of ["ALL","MALE","FEMALE"]) {
      for (let index = 0; index < 15; index++) {
        xml = xml.split(`{{${prefix}_COUNT_${index}}}`).join(escapeXml(data[`${prefix}_COUNT_${index}`] ?? ""));
        xml = xml.split(`{{${prefix}_PERCENT_${index}}}`).join(escapeXml(data[`${prefix}_PERCENT_${index}`] ?? ""));
      }
    }
    zip.file(documentPath, xml);
    const blob = await zip.generateAsync({ type:"blob", mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${data.COURSE_CODE || "COURSE"}_Course_Report.docx`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast("Word report downloaded.");
  } catch (error) {
    toast(error.message || "Word export failed.");
  }
});
