import os

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ Created: {path}")

# Ensure all directories exist
directories = [
    "src/pages",
    "src/pages/auth",
    "src/components",
    "src/components/layouts",
    "src/store",
    "src/store/slices",
    "src/services",
    "src/styles"
]

for directory in directories:
    os.makedirs(directory, exist_ok=True)
    print(f"✅ Directory: {directory}")

# Fix CSS
css_content = '''@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    @apply border-dark-200 dark:border-dark-800;
  }
  
  body {
    @apply bg-white dark:bg-dark-950 text-dark-900 dark:text-dark-50;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4, h5, h6 {
    @apply font-display font-semibold;
  }
}

@layer components {
  .btn {
    @apply px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
  }

  .btn-primary {
    @apply bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500;
  }

  .btn-secondary {
    @apply bg-dark-200 dark:bg-dark-700 text-dark-900 dark:text-dark-50 hover:bg-dark-300 dark:hover:bg-dark-600;
  }

  .btn-ghost {
    @apply bg-transparent hover:bg-dark-100 dark:hover:bg-dark-800 text-dark-700 dark:text-dark-300;
  }

  .input {
    @apply w-full px-4 py-2.5 bg-white dark:bg-dark-900 border border-dark-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all;
  }

  .card {
    @apply bg-white dark:bg-dark-900 border border-dark-200 dark:border-dark-800 rounded-xl shadow-sm;
  }

  .glass {
    @apply bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border border-dark-200/50 dark:border-dark-800/50;
  }

  .skeleton {
    @apply animate-shimmer bg-gradient-to-r from-dark-200 via-dark-300 to-dark-200 dark:from-dark-800 dark:via-dark-700 dark:to-dark-800;
  }
}

@layer utilities {
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }

  .text-gradient {
    @apply bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-purple-600;
  }
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  @apply bg-dark-100 dark:bg-dark-900;
}

::-webkit-scrollbar-thumb {
  @apply bg-dark-400 dark:bg-dark-700 rounded-full;
}

::-webkit-scrollbar-thumb:hover {
  @apply bg-dark-500 dark:bg-dark-600;
}

::selection {
  @apply bg-primary-500/20 text-primary-900;
}
'''

create_file('src/styles/index.css', css_content)

# PostCSS config
postcss_content = '''export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
'''

create_file('postcss.config.js', postcss_content)

print("\n🎉 All files fixed!")
print("\nNext steps:")
print("1. Stop the dev server (Ctrl+C)")
print("2. Delete node_modules and package-lock.json")
print("3. Run: npm install")
print("4. Run: npm run dev")