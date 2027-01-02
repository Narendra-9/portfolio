import { useId } from 'react';
import { TbMoon, TbSun, TbSunrise, TbSunset2 } from 'react-icons/tb';
import { times } from '../useTimeOfDay';
import styles from './TimeSwitch.module.css';

const icons = { morning: TbSunrise, afternoon: TbSun, evening: TbSunset2, night: TbMoon };
const label = (time) => time[0].toUpperCase() + time.slice(1);

export default function TimeSwitch({ time, onChange }) {
  const group = useId();
  return (
    <fieldset className={styles.switch} style={{ '--at': times.indexOf(time) }}>
      <legend>Time of day</legend>
      {times.map((option) => {
        const Icon = icons[option];
        return (
          <label key={option} title={label(option)}>
            <input type="radio" name={group} value={option} checked={option === time} onChange={() => onChange(option)} />
            <Icon aria-hidden="true" />
            <span>{label(option)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
