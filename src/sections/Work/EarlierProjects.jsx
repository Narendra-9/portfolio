import AskButton from '../../components/AskButton/AskButton';
import shared from '../../styles/shared.module.css';
import ProjectLinks from './ProjectLinks';
import Skills from './Skills';
import styles from './EarlierProjects.module.css';

export default function EarlierProjects({ projects, onAsk }) {
  return (
    <>
      <h3 className={styles.title}>Earlier projects</h3>
      <p className={`${shared.soft} ${styles.intro}`}>Where I learned to build products from start to finish, without AI assistance.</p>
      <ul className={styles.list}>
        {projects.map((project) => (
          <li key={project.id}>
            <h4>{project.label}<small>{project.badge}</small></h4>
            <div>
              <strong>{project.pitch}</strong>
              <p>{project.summary}</p>
              <Skills stack={project.stack} />
            </div>
            <p className={styles.links}>
              <AskButton onClick={() => onAsk('chat', project.question)}>Ask my AI</AskButton>
              <ProjectLinks {...project} />
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
