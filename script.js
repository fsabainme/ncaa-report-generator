const gradeLabels = ["A+", "A", "B+", "B", "C+", "C", "D+", "D", "F", "Denied Entry", "In Progress", "Incomplete", "Pass", "Fail", "Withdrawn"];

const gradeDefaults = {
  ALL: {
    count: [6,3,2,1,2,2,1,2,0,0,0,0,19,0,1],
    percent: [31.6,15.7,10.5,5.3,10.5,10.5,5.3,10.5,0,0,0,0,95,0,5]
  },
  MALE: {
    count: [0,0,0,0,0,2,1,3,2,0,0,0,6,2,0],
    percent: [0,0,0,0,0,25,12.5,37.5,25,0,0,0,75,25,0]
  },
  FEMALE: {
    count: [5,1,0,1,1,2,0,2,1,0,0,1,12,1,2],
    percent: [31.25,6.25,0,6.25,6.25,12.5,0,12.5,12.5,0,0,18.75,75,6.25,12.5]
  }
};

const cloDefaults = {
  MALE: [
    ["1.1","K1","Quiz-1","70%","45%","Classify types of error (absolute and relative errors)","As the students were new to the subject, they found it difficult to understand the material clearly."],
    ["1.2","K1","Quiz-1","70%","45%","Clarify the rate of convergence","As the students were new to the subject, they found it difficult to understand the material clearly."],
    ["2.1","S3","Mid Exam","70%","67%","Compute the errors and the rates of convergence.","The target was achieved to a satisfactory extent."],
    ["2.2","S3","Mid Exam","70%","67%","Approximate solution of nonlinear equations by iterative methods.","The target was achieved to a satisfactory extent."],
    ["2.3","S3","Assignment","70%","65%","Analyze the Finite difference, Newton's divided difference, Lagrange interpolation, forward and backward difference.","The target was achieved to a satisfactory extent."],
    ["2.4","S3","Final Exam","70%","55%","Implement numerical differentiation for the first and second derivative.","Students were unable to answer some of the questions satisfactorily."],
    ["2.5","S3","Final Exam","70%","55%","Implement numerical integration using Trapezoidal and Simpson's rules.","Students were unable to answer some of the questions satisfactorily."],
    ["2.6","S4","Practical Assignment","70%","60%","Write a computer code for computational method.","The target was achieved to a satisfactory extent."],
    ["3.1","V2","Viva","70%","60%","Group discussion and management","The target was achieved to a satisfactory extent."]
  ],
  FEMALE: [
    ["1.1","K1","Quiz-1","70%","50%","Classify types of error (absolute and relative errors)","As the students were new to the subject, they found it difficult to understand the material clearly."],
    ["1.2","K1","Quiz-1","70%","50%","Clarify the rate of convergence","As the students were new to the subject, they found it difficult to understand the material clearly."],
    ["2.1","S3","Mid Exam","70%","68%","Compute the errors and the rates of convergence.","The target was achieved to a satisfactory extent."],
    ["2.2","S3","Mid Exam","70%","68%","Approximate solution of nonlinear equations by iterative methods.","The target was achieved to a satisfactory extent."],
    ["2.3","S3","Assignment","70%","67%","Analyze the Finite difference, Newton's divided difference, Lagrange interpolation, forward and backward difference.","The target was achieved to a satisfactory extent."],
    ["2.4","S3","Final Exam","70%","58%","Implement numerical differentiation for the first and second derivative.","Students were unable to answer some of the questions satisfactorily."],
    ["2.5","S3","Final Exam","70%","58%","Implement numerical integration using Trapezoidal and Simpson's rules.","Students were unable to answer some of the questions satisfactorily."],
    ["2.6","S4","Practical Assignment","70%","62%","Write a computer code for computational method.","The target was achieved to a satisfactory extent."],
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
