import shared from '../../styles/shared.module.css';

const outside = { target: '_blank', rel: 'noreferrer' };

export default function ProjectLinks({ code, live }) {
  return (
    <>
      {code && <a className={shared.link} href={code} {...outside}>View code</a>}
      {live && <a className={shared.link} href={live} {...outside}>Try it live</a>}
    </>
  );
}
