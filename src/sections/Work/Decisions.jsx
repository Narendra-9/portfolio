import styles from './Decisions.module.css';

/** What was decided, why, and what it changed. */
export default function Decisions({ decisions, decisionsTitle, result }) {
  return (
    <div className={styles.decisions}>
      <h4>{decisionsTitle}</h4>
      <ul data-plain={!result}>
        {decisions.map(({ choice, why, measure, bars, table, gain }) => (
          <li key={choice} data-wide={!bars}>
            <div><strong>{choice}</strong><p>{why}</p></div>
            {bars && (
              <div>
                <p className={styles.measure}>{measure}<b>{gain}</b></p>
                <dl>
                  {bars.map(([name, value, shown]) => (
                    <div key={name}><dt>{name}</dt><dd><i aria-hidden="true"><b style={{ width: `${(value / Math.max(...bars.map((bar) => bar[1]))) * 100}%` }} /></i>{shown}</dd></div>
                  ))}
                </dl>
              </div>
            )}
            {table && (
              <table>
                <thead><tr>{table[0].map((name) => (name ? <th key={name} scope="col">{name}</th> : <td key="blank" />))}</tr></thead>
                <tbody>
                  {table.slice(1).map(([[name, note], ...cells]) => (
                    <tr key={name + note}><th scope="row">{name}<small>{note}</small></th>{cells.map((cell) => <td key={cell}>{cell}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            )}
          </li>
        ))}
      </ul>
      {result && <p className={styles.result}>{result[0]}<b>{result[1]}<span aria-label="to"> → </span><em>{result[2]}</em></b></p>}
    </div>
  );
}
