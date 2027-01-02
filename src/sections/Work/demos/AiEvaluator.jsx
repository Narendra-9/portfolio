import { useState } from 'react';
import Frame from './Frame';
import demo from './demo.module.css';
import styles from './AiEvaluator.module.css';

// A made-up training assignment, marked point by point. `lit` is the line of code behind the mark.
const report = [
  {
    point: 'Requirements', score: 24, max: 30, file: 'LeaveController.java', lit: 3,
    why: 'People can apply and managers can approve. Rejecting a request is missing.',
    code: ['@PostMapping', 'Leave apply(LeaveRequest request)', '', '@PutMapping("/{id}/approve")', 'Leave approve(Long id)'],
  },
  {
    point: 'Business rules', score: 12, max: 25, file: 'LeaveService.java', lit: 3,
    why: 'Only the form checks the balance, and that can be skipped. Check it here too.',
    code: ['Leave approve(Long id) {', '  Leave leave = repo.find(id);', '  leave.setStatus(APPROVED);', '  balance.deduct(leave);', '  return repo.save(leave);', '}'],
  },
  {
    point: 'Database', score: 14, max: 20, file: 'leave_report.sql', lit: 5,
    why: 'This filter drops everyone with no approved leave. Move it into the join.',
    code: ['SELECT e.name,', '       SUM(l.days) AS days_taken', 'FROM employees e', 'LEFT JOIN leave_requests l', '  ON l.employee_id = e.id', "WHERE l.status = 'APPROVED'", 'GROUP BY e.id, e.name'],
  },
  {
    point: 'Code quality', score: 13, max: 15, file: 'LeaveForm.jsx', lit: 1,
    why: 'Clear names, and each part does one job. Easy to follow.',
    code: ['const days = workdays(from, to);', 'const tooLong = days > balance;', '', '<button disabled={tooLong}>', '  Apply for leave', '</button>'],
  },
  {
    point: 'Tests', score: 3, max: 10, file: 'LeaveServiceTest.java', lit: 1,
    why: 'Only the simple case is tested. Nothing covers an empty balance.',
    code: ['@Test', 'void approvesLeave() {', '  var leave = service.approve(1);', '  assertEquals(APPROVED,', '      leave.getStatus());', '}'],
  },
];
const sum = (key) => report.reduce((total, mark) => total + mark[key], 0);

export default function AiEvaluator() {
  const [open, setOpen] = useState(2);
  const { file, code, lit } = report[open];
  return (
    <Frame title="A sample training assignment" note="Pick a mark to see why">
      <p className={styles.task}><b>The assignment</b>Build a leave app. People apply, managers approve or reject, and nobody can take more leave than they have.</p>
      <div className={demo.grading}>
        <div className={demo.file}>
          <p>{file}</p>
          <pre>{code.map((line, i) => <code key={i} data-lit={i === lit}>{line || ' '}</code>)}</pre>
        </div>
        <div className={styles.marks}>
          {report.map(({ point, score, max, why }, i) => (
            <button key={point} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>
              {point}
              <span><b>{score}</b> / {max}</span>
              <small>{why}</small>
            </button>
          ))}
        </div>
      </div>
      <p className={styles.total}><b>{sum('score')}<small> / {sum('max')}</small></b>A good base with clean code. Check the leave balance before approving, and test what happens when things go wrong.</p>
    </Frame>
  );
}
