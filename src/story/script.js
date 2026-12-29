// Each encounter belongs to a named adult in the story, independent of the passing crowd.
export const say = (line, after, effect = {}) => ({ line, after, ...effect });
export const again = (line, retry) => ({ line, retry });
export const meet = (place, name, age, line, options, settings = {}) =>
  ({ place, name, age, line, options, mode: 'foot', ...settings });
export const stop = (place, name, line, action, settings = {}) =>
  ({ place, name, line, options: [say(action)], ...settings });
export const chapter = (title, brief, pay, steps, outro) => ({ title, brief, pay, steps, outro });
