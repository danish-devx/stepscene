/* ------------------------------------------------------------------ */
/* Topic data loader — maps slugs to their full visualization data.    */
/* ------------------------------------------------------------------ */

import eventLoop from './event-loop';
import hoisting from './hoisting';
import executionContext from './execution-context';
import closures from './closures';
import promises from './promises';
import thisKeyword from './this-keyword';
import scopeChain from './scope-chain';
import typeCoercion from './type-coercion';
import destructuring from './destructuring';
import spreadRest from './spread-rest';
import prototypalInheritance from './prototypal-inheritance';
import referenceVsValue from './reference-vs-value';
import heapStack from './heap-stack';
import garbageCollection from './garbage-collection';
import generatorsIterators from './generators-iterators';
import eventDelegation from './event-delegation';
import modulesImports from './modules-imports';
import asyncAwait from './async-await';
import debounceThrottle from './debounce-throttle';

const topicData = {
  'event-loop': eventLoop,
  hoisting,
  'execution-context': executionContext,
  closures,
  promises,
  'this-keyword': thisKeyword,
  'scope-chain': scopeChain,
  'type-coercion': typeCoercion,
  destructuring,
  'spread-rest': spreadRest,
  'prototypal-inheritance': prototypalInheritance,
  'reference-vs-value': referenceVsValue,
  'heap-stack': heapStack,
  'garbage-collection': garbageCollection,
  'generators-iterators': generatorsIterators,
  'event-delegation': eventDelegation,
  'modules-imports': modulesImports,
  'async-await': asyncAwait,
  'debounce-throttle': debounceThrottle,
};

export const getTopic = (slug) => topicData[slug];
export default topicData;
