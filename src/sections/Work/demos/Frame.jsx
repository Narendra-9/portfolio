import demo from './demo.module.css';

/** The box around an example. What is in it is made up unless `note` says otherwise, and never calls the real product. */
export default function Frame({ title, note = 'Sample data', children }) {
  return (
    <div className={demo.demo}>
      <p className={demo.title}><span>{title}</span><span>{note}</span></p>
      {children}
    </div>
  );
}
