/** `mechanic-template`: lógica + View. O registro (../registry.ts) encontra esta pasta sozinho. */
import { defineMechanic } from '../types.ts';
import { logic } from './logic.ts';
import { View } from './View.tsx';

export const mechanic = defineMechanic({ ...logic, View });
