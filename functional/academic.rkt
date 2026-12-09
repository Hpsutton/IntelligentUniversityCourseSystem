#lang racket

(define alice-grades 
'((cs101 95 3)
  (cs102 85 3)
  (math101 90 3)
  (math201 80 3)))

(define bob-grades
'((cs101 75 3)
  (math101 65 3)
  (cs102 55 3)))

(define charlie-grades
'((cs101 88 3)
  (cs102 92 3)
  (cs201 85 3)
  (math101 78 3)
  (math201 90 3)))

(define diana-grades
'((cs101 50 3)
  (math101 70 3)))

(define (letter-grade grade)
  (cond
    [(>= grade 90) "A"]
    [(>= grade 80) "B"]
    [(>= grade 70) "C"]
    [(>= grade 60) "D"]
    [else "F"]))

(define (grade-points grade)
  (cond
    [(>= grade 90) 4.0]
    [(>= grade 80) 3.0]
    [(>= grade 70) 2.0]
    [(>= grade 60) 1.0]
    [else 0.0]))

(define (count-courses records)
  (if (null? records)
      0
      (+ 1 (count-courses (cdr records)))))

(define (total-credits records)
  (if (null? records)
      0
      (+ (caddr (car records)) (total-credits (cdr records)))))

(define (earned-credits records)
  (if (null? records)
      0
      (if (>= (cadr (car records)) 60)
          (+ (caddr (car records)) (earned-credits (cdr records)))
          (earned-credits (cdr records)))))

(define (extract-grades records)
  (map (lambda (record) (cadr record)) records))

(define (passed-courses records)
  (filter (lambda (record) (>= (cadr record) 60)) records))

(define (failed-courses records)
  (filter (lambda (record) (< (cadr record) 60)) records))

(define (honor-courses records)
  (filter (lambda (record) (>= (cadr record) 90)) records))

(define (calculate-average records)
  (if (null? records)
      0
      (/ (foldl + 0.0 (extract-grades records)) (count-courses records))))

(define (apply-to-grades func records)
  (map func (extract-grades records)))

(define (calculate-gpa records)
  (if (null? records)
      0.0
      (/ (foldl + 0.0 (map (lambda (record) (* (grade-points (cadr record)) (caddr record))) records)) 
      (total-credits records))))

(define (academic-standing records)
  (cond
    [(null? records) "No Records"]
    [(< (calculate-gpa records) 2.0) "Academic Probation"]
    [(< (calculate-gpa records) 3.0) "Satisfactory"]
    [(< (calculate-gpa records) 3.5) "Good"]
    [(<= (calculate-gpa records) 4.0) "Excellent"]))

(module+ main
  (define student-id 
    (vector-ref (current-command-line-arguments) 0))

  (define records
    (cond
      [(string=? student-id "s001") alice-grades]
      [(string=? student-id "s002") bob-grades]
      [(string=? student-id "s003") charlie-grades]
      [(string=? student-id "s004") diana-grades]
      [else (error "Student not found")]))
  
  (displayln (calculate-gpa records)))