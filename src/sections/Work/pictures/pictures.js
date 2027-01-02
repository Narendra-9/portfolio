import agentReliability from './agent-reliability.jpg';
import aiEvaluator from './ai-evaluator.jpg';
import brickKiln from './brick-kiln.jpg';
import portfolio from './portfolio.jpg';
import syntheticData from './synthetic-data.jpg';
import workforceCompass from './workforce-compass.jpg';

/** The screen beside each featured project's name, by the project's id in data/projects.js. 1600 pixels wide, 1.68 times as wide as tall. */
export const pictures = {
  'agent-reliability': { src: agentReliability, alt: 'The live QuickBite support app, with a customer’s order and four situations to try' },
  'ai-evaluator': { src: aiEvaluator, alt: 'A project reviewed file by file: two lines of code marked, each with its reason, and a score of 66 out of 100' },
  'workforce-compass': { src: workforceCompass, alt: 'The app’s first screen, where you choose a workspace: Jenny the client partner, Sarah the workforce planner or Raj the delivery manager' },
  'brick-kiln': { src: brickKiln, alt: 'Four satellite photos of Bihar with the kilns the AI found, missed and got wrong' },
  'synthetic-data': { src: syntheticData, alt: 'The rule “Nobody can order before they join”, a trial run that caught one mistake, and a full run with 320,000 of 500,000 orders made' },
  portfolio: { src: portfolio, alt: 'A video call with the AI version of me, answering how I know my AI agent works' },
};
