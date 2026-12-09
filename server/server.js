const express = require("express");
const { execFile } = require("child_process");
const app = express();

app.use(express.json());  // Accepts the JSON request
app.use(express.static("../web"));

app.listen(3000, () => {    // Listens on port 3000
    console.log("Server is running");
});

app.post("/api/eligibility", (req, res) => {
    const data = req.body;

    const student = data.student;
    const course = data.course;
    const studentPattern = /^s[0-9]{3}$/;
    const coursePattern = /^[A-Z]{2,4}[0-9]{3}$/;

    if (typeof student !== "string" || !studentPattern.test(student)) {
        return res.status(400).json({error: "Invalid student ID"});
    }
    else if (typeof course !== "string" || !coursePattern.test(course)) {
        return res.status(400).json({error: "Invalid course ID"});
    }

    const goal = `(eligible(${student},${course.toLowerCase()}) -> write(true) ; write(false)), nl, findall(X, missing_prerequisite(${student}, ${course.toLowerCase()}, X), Missing), write(Missing)`;

    executeProlog(goal, (error, stdout, stderr) => {
        if (error) {
            console.error(stderr || error.message);
            return res.status(500).json({error: "Prolog execution failed"});
        }
        const lines = stdout.trim().split(/\r?\n/);
        const eligible = lines[0] === "true";
        const missing = lines[1].slice(1, -1);

        let missingPrerequisites = [];
        if (missing !== "") {
            missingPrerequisites = missing.toUpperCase().split(",");
        }

        res.json({student: student,
                    course: course,
                    eligible: eligible,
                    missingPrerequisites: missingPrerequisites});
    });
});

app.post("/api/gpa", (req, res) => {
    const data = req.body;
    const student = data.student;
    const studentPattern = /^s[0-9]{3}$/;

    if (typeof student !== "string" || !studentPattern.test(student)) {
        return res.status(400).json({error: "Invalid student ID"});
    }

    executeRacket(student, (error, stdout, stderr) => {
        if (error) {
            console.error(stderr || error.message);
            return res.status(500).json({error: "Racket execution failed"});
        }

        const gpa = Number(stdout.trim());

        res.json({student: student,
                    gpa: gpa.toFixed(2)});
    });
});

app.post("/api/query", (req, res) => {
    const data = req.body;
    const query = data.query;

    const gpaPattern = /^SHOW GPA (s[0-9]{3});$/;
    const coursePattern = /^SHOW COURSES;$/;
    const studentPattern = /^SHOW STUDENTS;$/;
    const gradePattern = /^SHOW GRADES (s[0-9]{3});$/;
    const eligiblePattern = /^SHOW ELIGIBLE (s[0-9]{3});$/;
    const prereqPattern = /^SHOW PREREQUISITES ([A-Z]{2,4}[0-9]{3});$/;
    const checkPattern = /^CHECK (s[0-9]{3}) ([A-Z]{2,4}[0-9]{3});$/;
    const creditPattern = /^SHOW COURSES WHERE CREDITS (>=|<=|=|>|<) ([0-9]+);$/;

    if (typeof query !== "string") {
        return res.status(400).json({error: "Query isn't a string"});
    }

    if (gpaPattern.test(query)) {
        const match = query.match(gpaPattern);
        const student = match[1];
        const validStudents = ["s001", "s002", "s003", "s004"];

        if (!validStudents.includes(student)) {
            return res.status(404).json({error: "Student not found"});
        }

        executeRacket(student, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Racket execution failed"});
            }

            const gpa = Number(stdout.trim());

            res.json({student: student,
                        gpa: gpa.toFixed(2)});
        });
    }
    else if (coursePattern.test(query)) {
        const goal = `findall(X, course(X, _, _), Courses), write(Courses)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(1, -1)
            let courses = [];
            if (line !== "") {
                courses = line.toUpperCase().split(",")
            }

            res.json({courses: courses});
        });
    }
    else if(studentPattern.test(query)) {
        const goal = `findall([ID, Name], student(ID, Name), Students), write(Students)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(2, -2)
            let Students = [];
            if (line !== "") {
                Students = line.split("],[");
            }

            const studentList = [];
            for (let student of Students) {
                const parts = student.split(",");
                studentList.push({id: parts[0], name: parts[1]});
            }

            res.json({students: studentList});
        });
    }
    else if (gradePattern.test(query)) {
        const match = query.match(gradePattern);
        const student = match[1];
        const validStudents = ["s001", "s002", "s003", "s004"];

        if (!validStudents.includes(student)) {
            return res.status(404).json({error: "Student not found"});
        }

        const goal = `findall([Course, Grade], grade(${student}, Course, Grade), Grades), write(Grades)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(2, -2)
            let Grades = [];
            if (line !== "") {
                Grades = line.split("],[");
            }

            const gradeList = [];
            for (let grade of Grades) {
                const parts = grade.split(",");
                gradeList.push({course: parts[0].toUpperCase(), grade: Number(parts[1])});
            }
            
            res.json({grades: gradeList});
        });
    }
    else if (eligiblePattern.test(query)) {
        const match = query.match(eligiblePattern);
        const student = match[1];
        const validStudents = ["s001", "s002", "s003", "s004"];

        if (!validStudents.includes(student)) {
            return res.status(404).json({error: "Student not found"});
        }

        const goal = `findall(Course, eligible(${student}, Course), Courses), write(Courses)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(1, -1);
            let courses = [];
            if (line !== "") {
                courses = line.toUpperCase().split(",");
            }

            res.json({eligible: courses});
        });
    }
    else if (prereqPattern.test(query)) {
        const match = query.match(prereqPattern);
        const course = match[1];
        const validCourses = ["CS101", "CS102", "CS201", "CS202", "CS301", "CS302", "CS303", "MATH101", "MATH201", "WEB101"];

        if (!validCourses.includes(course)) {
            return res.status(404).json({error: "Course not found"});
        }

        const goal = `findall(Prereq, prerequisite(${course.toLowerCase()}, Prereq), Prereqs), write(Prereqs)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(1, -1);
            let prereqs = [];
            if (line !== "") {
                prereqs = line.toUpperCase().split(",");
            }

            res.json({prerequisites: prereqs});
        });
    }
    else if (checkPattern.test(query)) {
        const match = query.match(checkPattern);
        const student = match[1];
        const course = match[2];
        const validStudents = ["s001", "s002", "s003", "s004"];
        const validCourses = ["CS101", "CS102", "CS201", "CS202", "CS301", "CS302", "CS303", "MATH101", "MATH201", "WEB101"];
        
        if (!validStudents.includes(student)) {
            return res.status(404).json({error: "Student not found"});
        }

        if (!validCourses.includes(course)) {
            return res.status(404).json({error: "Course not found"});
        }

        const goal = `(eligible(${student},${course.toLowerCase()}) -> write(true) ; write(false))`
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const lines = stdout.trim().split(/\r?\n/);
            const eligible = lines[0] === "true";

            res.json({student: student,
                        course: course,
                        eligible: eligible});
        });
    }
    else if (creditPattern.test(query)) {
        const match = query.match(creditPattern);
        let operator = match[1];
        if (operator === "<=") {
            operator = "=<";
        }
        else if (operator === "=") {
            operator = "=:=";
        }
        const credits = match[2];

        const goal = `findall(Course, (course(Course, _, Credits), Credits ${operator} ${credits}), Courses), write(Courses)`;
        executeProlog(goal, (error, stdout, stderr) => {
            if (error) {
                console.error(stderr || error.message);
                return res.status(500).json({error: "Prolog execution failed"});
            }

            const line = stdout.trim().slice(1, -1);
            let courses = [];
            if (line !== "") {
                courses = line.toUpperCase().split(",");
            }
            else {
                courses = "No matching courses"
            }

            res.json({courses: courses});
        })
    }
    else {
        return res.status(400).json({error: "Invalid query"});
    }
});

function executeRacket(student, callback) {
    const args = ["../functional/academic.rkt", student];
    execFile("racket", args, callback);
}

function executeProlog(goal, callback) {
    const args = [
            "-q",
            "-s", "../logic/registration.pl",
            "-g", goal,
            "-t", "halt"
    ];
    execFile("swipl", args, callback);
}