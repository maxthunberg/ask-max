// Writes the agent guide for the edge function (see tests/unit/agent-guide.spec.ts)
import { execSync } from 'node:child_process';

execSync('npx playwright test tests/unit/agent-guide.spec.ts --project=unit', {
  stdio: 'inherit',
  env: { ...process.env, WRITE_AGENT_GUIDE: '1' },
});
