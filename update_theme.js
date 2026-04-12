const fs = require('fs');
const path = require('path');

const directories = [
  path.join(__dirname, 'src', 'pages'),
  path.join(__dirname, 'src', 'components')
];

const patterns = [
  { regex: /\bbg-\[#020617\]\b/g, replacement: 'bg-slate-50 dark:bg-[#020617]' },
  { regex: /\btext-white\b(?!(\/[0-9]+|\]))/g, replacement: 'text-slate-900 dark:text-white' },
  { regex: /\bbg-white\/5\b/g, replacement: 'bg-white shadow-sm dark:shadow-none dark:bg-white/5' },
  { regex: /\bbg-white\/\[0\.04\]\b/g, replacement: 'bg-white shadow-sm dark:shadow-none dark:bg-white/[0.04]' },
  { regex: /\bbg-white\/\[0\.03\]\b/g, replacement: 'bg-white shadow-sm dark:shadow-none dark:bg-white/[0.03]' },
  { regex: /\bborder-white\/10\b/g, replacement: 'border-slate-200 dark:border-white/10' },
  { regex: /\bborder-white\/5\b/g, replacement: 'border-slate-200 dark:border-white/5' },
  { regex: /\bbg-\[#0a101d\]\b/g, replacement: 'bg-white dark:bg-[#0a101d]' },
  { regex: /\bbg-\[#0b1220\]\b/g, replacement: 'bg-white dark:bg-[#0b1220]' },
  { regex: /\btext-slate-400\b/g, replacement: 'text-slate-600 dark:text-slate-400' },
  { regex: /\btext-slate-300\b/g, replacement: 'text-slate-700 dark:text-slate-300' },
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let original = content;
      
      for (const { regex, replacement } of patterns) {
        // Only replace if it's not already replaced
        // We can do a simple check or just blindly replace and then clean duplicates.
        // It's safer to check if the string contains dark: already nearby, but regex is simpler.
        // Let's do a replace that avoids doubling up
        content = content.replace(regex, (match, p1, offset, str) => {
          // If preceded by 'dark:' skip
           const before = str.substring(Math.max(0, offset - 6), offset);
           if (before.includes('dark:')) return match;
           // If the replacement is already in the file, we might be doubling. 
           // We'll rely on the exact match of the un-prefixed class.
           return replacement;
        });
      }
      
      if (content !== original) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${file}`);
      }
    }
  }
}

directories.forEach(processDirectory);
console.log("Done updating layout themes.");
