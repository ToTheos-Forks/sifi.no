const fs = require('fs');
const path = require('path');

describe('sanity/client', () => {
  let sourceCode;
  let configContent;

  beforeAll(() => {
    sourceCode = fs.readFileSync(path.resolve(__dirname, 'client.js'), 'utf-8');
    const match = sourceCode.match(/createClient\(\s*\{([\s\S]*?)\}\s*\)/);
    configContent = match ? match[1] : '';
  });

  it('should import createClient from next-sanity', () => {
    expect(sourceCode).toMatch(
      /import\s*\{\s*createClient\s*\}\s*from\s*['"]next-sanity['"]/
    );
  });

  it('should call createClient with a configuration object', () => {
    expect(sourceCode).toMatch(/createClient\(\s*\{/);
  });

  it('should export the client instance', () => {
    expect(sourceCode).toMatch(/export\s+const\s+client/);
  });

  it('should configure projectId as "5vmcqwdv"', () => {
    expect(configContent).toMatch(/projectId:\s*['"]5vmcqwdv['"]/);
  });

  it('should configure dataset as "production"', () => {
    expect(configContent).toMatch(/dataset:\s*['"]production['"]/);
  });

  it('should configure apiVersion as "2024-01-01"', () => {
    expect(configContent).toMatch(/apiVersion:\s*['"]2024-01-01['"]/);
  });

  it('should configure useCdn as false', () => {
    expect(configContent).toMatch(/useCdn:\s*false/);
  });
});
