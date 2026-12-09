const students = [
{ id: "s001", name: "Alice",
courses: ["CS101", "CS102", "MATH101", "MATH201"],
grades: [95, 85, 90, 80] },
{ id: "s002", name: "Bob",
courses: ["CS101", "MATH101", "CS102"], grades: [75, 65, 55] },
{ id: "s003", name: "Charlie",
courses: ["CS101", "CS102", "CS201", "MATH101", "MATH201"],
grades: [88, 92, 85, 78, 90] },
{ id: "s004", name: "Diana", courses: ["CS101", "MATH101"],
grades: [50, 70] }
];

const prerequisites = {
CS101: [], CS102: ["CS101"], CS201: ["CS101"],
CS202: ["CS102"], CS301: ["CS102", "CS201"],
CS302: ["CS102", "MATH201"], CS303: ["CS302", "MATH201"],
MATH101: [], MATH201: ["MATH101"], WEB101: []
};

function getStudent(id) {
    for (let student of students) {
        if (student.id === id) {
            return student;
        }
    }
    return null;
}

function calculateAverage(grades) {
    let total = 0;
    if (grades.length === 0) {
        return 0;
    }
    else {
        for (let grade of grades) {
            if (grade < 0 || grade > 100) {
                throw new Error("Invalid grade: " + grade);
            }
            else {
            total += grade;
            }
        }
    }
    return total / grades.length;
}

function gradePoints(grade) {
    return grade >= 90 ? 4.0 :
           grade >= 80 ? 3.0 :
           grade >= 70 ? 2.0 :
           grade >= 60 ? 1.0 : 0.0;
}

function calculateGPA(grades) {
    let totalPoints = 0;
    for (let grade of grades) {
        totalPoints += gradePoints(grade);
    }
    return totalPoints / grades.length;
}

async function showInformation() {
    const studentID = document.querySelector("#select-student");
    const student = getStudent(studentID.value);
    const studentInfo = document.querySelector(".display-student-info");

    if (!student) {
        studentInfo.textContent = "Student not found.";
        return;
    }

    const response = await fetch("/api/gpa", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            student: studentID.value
        })
    });

    const result = await response.json();
        if (!response.ok) {
        alert(result.error || "Server request failed.");
        return;
    }

    studentInfo.textContent = " ";

    const headerElement = document.createElement("h2")
    headerElement.textContent = "Student Information";
    studentInfo.appendChild(headerElement);

    const nameElement = document.createElement("p");
    nameElement.textContent = "Name: " + student.name;
    studentInfo.appendChild(nameElement);

    const averageElement = document.createElement("p");
    averageElement.textContent = "Average Grade: " + calculateAverage(student.grades).toFixed(2) + "%";
    studentInfo.appendChild(averageElement);

    const gpaElement = document.createElement("p");
    gpaElement.textContent = "GPA: " + result.gpa;
    studentInfo.appendChild(gpaElement);

    const courseElement = document.createElement("ul");
    for (let course of student.courses) {
        const courseItem = document.createElement("li");
        courseItem.textContent = course + ": " + student.grades[student.courses.indexOf(course)] + "%";
        courseElement.appendChild(courseItem);
    }
    studentInfo.appendChild(courseElement);

    const line = document.createElement("hr")
    studentInfo.appendChild(line);
}

function hasPassed(student, course) {
    const index = student.courses.indexOf(course);
    if (index === -1) {
        return false;
    }
    return student.grades[index] >= 60;
}

function checkEligibility(student, course) {
    if (hasPassed(student, course)) {
        return false;
    }
    const prereqs = prerequisites[course];
    for (let prereq of prereqs) {
        if (!hasPassed(student, prereq)) {
            return false;
        }
    }
    return true;
}

async function showEligibility() {
    const studentID = document.querySelector("#select-student");
    const courseID = document.querySelector("#select-course");
    const student = getStudent(studentID.value);

    if (!student) {
        alert("Student not found.");
        return;
    }

    const response = await fetch("/api/eligibility", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            student: studentID.value,
            course: courseID.value
        })
    });

    const result = await response.json();
    if (!response.ok) {
        alert(result.error || "Server request failed.");
        return;
    }

    const eligible = result.eligible;
    const eligibilityInfo = document.querySelector(".eligibility-results");
    const resultElement = document.createElement("p");

    if (eligible) {
        resultElement.textContent = student.name + " is eligible to enroll in " + courseID.value + ".";
        resultElement.className = "eligible";
    }
    else {
        resultElement.textContent = student.name + " is not eligible to enroll in " + courseID.value + ".";
        const missingPrereqs = result.missingPrerequisites;
        if (missingPrereqs.length > 0) {
            const prereqElement = document.createElement("p");
            resultElement.appendChild(document.createElement("br"));
            resultElement.append("Missing prerequisites: " + missingPrereqs.join(", "));
        }
        resultElement.className = "uneligible";
    }
    eligibilityInfo.textContent = " ";
    eligibilityInfo.appendChild(resultElement);

    const line = document.createElement("hr")
    eligibilityInfo.appendChild(line);
}

async function showQuery() {
    const query = document.querySelector(".uql-input").value;

    const response = await fetch("/api/query", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            query: query
        })
    });

    const result = await response.json();
    if (!response.ok) {
        alert(result.error);
        return;
    }

    const uqlElement = document.querySelector(".query-output");
    uqlElement.textContent = " ";

    let resultElement = document.createElement("p");
    if (result.gpa !== undefined) {
        resultElement.textContent = "GPA: " + result.gpa;
    }
    else if(Array.isArray(result.courses)) {
        resultElement = document.createElement("ul");
        for (let course of result.courses) {
            const item = document.createElement("li");
            item.textContent = course;
            resultElement.appendChild(item);
        }
    }
    else if(Array.isArray(result.students)) {
        resultElement = document.createElement("ul");
        for (let student of result.students) {
            const item = document.createElement("li");
            item.textContent = student.id + ": " + student.name;
            resultElement.appendChild(item);
        }
    }
    else if (Array.isArray(result.grades)) {
        resultElement = document.createElement("ul");
        for (let grade of result.grades) {
            const item = document.createElement("li");
            item.textContent = grade.course + ": " + grade.grade + "%";
            resultElement.appendChild(item);
        }
    }
    else if (Array.isArray(result.eligible)) {
        resultElement = document.createElement("ul");
        for (let course of result.eligible) {
            const item = document.createElement("li");
            item.textContent = course;
            resultElement.appendChild(item);
        }
    }
    else if (Array.isArray(result.prerequisites)) {
        resultElement = document.createElement("ul");
        for (let prereq of result.prerequisites) {
            const item = document.createElement("li");
            item.textContent = prereq;
            resultElement.appendChild(item);
        }
    }
    else if (typeof result.eligible === "boolean") {
        resultElement.textContent = result.student + ": " + result.course + " - " + (result.eligible ? "Eligible" : "Ineligible");
    }
    else if (result.courses !== undefined) {
        if (Array.isArray(result.courses)) {
            resultElement = document.createElement("ul");
            for (let course of result.courses) {
                const item = document.createElement("li");
                item.textContent = course;
                resultElement.appendChild(item);
            }
        }
        else if (typeof result.courses === "string") {
            resultElement.textContent = "No matching courses";
        }
    }
    uqlElement.appendChild(resultElement);
}

document
  .querySelector("#student-button")
  .addEventListener("click", function (event) {
    event.preventDefault();
    showInformation();
  });

document
  .querySelector("#eligibility-button")
  .addEventListener("click", function (event) {
    event.preventDefault();
    showEligibility();
  });

document
  .querySelector("#uql-button")
  .addEventListener("click", function (event) {
    event.preventDefault();
    showQuery();
  });