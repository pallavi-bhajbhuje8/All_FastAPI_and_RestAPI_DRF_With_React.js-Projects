const fs = require('fs');
const path = require('path');

// Create styles directory
const stylesDir = path.join(__dirname, 'src', 'styles');
if (!fs.existsSync(stylesDir)) {
  fs.mkdirSync(stylesDir, { recursive: true });
}

// index.css content
const indexCss = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50;
  }
}

@layer components {
  .btn-primary {
    @apply px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all;
  }
  
  .card-glass {
    @apply bg-white/80 dark:bg-gray-900/80 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-xl;
  }
  
  .input-field {
    @apply w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-blue-500;
  }
}

.text-gradient {
  @apply bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent;
}
`;

// animations.css content
const animationsCss = `@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.hover-lift {
  transition: transform 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-8px);
}
`;

// Write files
fs.writeFileSync(path.join(stylesDir, 'index.css'), indexCss);
fs.writeFileSync(path.join(stylesDir, 'animations.css'), animationsCss);

console.log('✅ CSS files created successfully!');
console.log('   - src/styles/index.css');
console.log('   - src/styles/animations.css');