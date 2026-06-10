#!/usr/bin/env node

import { setupCli } from '../src/index.js';

const program = setupCli();
program.parse(process.argv);
