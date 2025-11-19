#!/usr/bin/env node
/**
 * Script to add API integration scripts to all HTML files
 */

const fs = require('fs');
const path = require('path');

const API_SCRIPTS = `  <!-- API Integration Scripts -->
  <script src="assets/js/utils/storage.js"></script>
  <script src="assets/js/env-loader.js"></script>
  <script src="assets/js/config.js"></script>
  <script src="assets/js/api/client.js"></script>
  <script src="assets/js/utils/errorHandler.js"></script>
  <script src="assets/js/services/authService.js"></script>
  <script src="assets/js/services/productService.js"></script>
  <script src="assets/js/services/cartService.js"></script>
  <script src="assets/js/services/orderService.js"></script>
  <script src="assets/js/services/categoryService.js"></script>
  <script src="assets/js/services/paymentService.js"></script>
  <script src="assets/js/services/adminService.js"></script>
  
  <!-- Page Scripts -->`;

function addApiScriptsToHtml(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if API scripts already added
    if (content.includes('assets/js/api/client.js')) {
      console.log(`⏭️  Skipping ${filePath} - API scripts already present`);
      return false;
    }
    
    // Find script tag or </body> tag
    const scriptPattern = /(<script[^>]*src=["']script\.js["'][^>]*>)/i;
    const bodyEndPattern = /<\/body>/i;
    
    if (scriptPattern.test(content)) {
      // Replace script tag with API scripts + script tag
      content = content.replace(scriptPattern, API_SCRIPTS + '\n$1');
      console.log(`✅ Added API scripts to ${filePath} (before script.js)`);
    } else if (bodyEndPattern.test(content)) {
      // Add before </body>
      content = content.replace(bodyEndPattern, API_SCRIPTS + '\n</body>');
      console.log(`✅ Added API scripts to ${filePath} (before </body>)`);
    } else {
      console.log(`⚠️  Could not find insertion point in ${filePath}`);
      return false;
    }
    
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

// Get all HTML files in frontend directory
const frontendDir = path.join(__dirname, '..');
const htmlFiles = fs.readdirSync(frontendDir)
  .filter(file => file.endsWith('.html'))
  .map(file => path.join(frontendDir, file));

console.log(`Found ${htmlFiles.length} HTML files\n`);

let updated = 0;
htmlFiles.forEach(file => {
  if (addApiScriptsToHtml(file)) {
    updated++;
  }
});

console.log(`\n✅ Updated ${updated} out of ${htmlFiles.length} HTML files`);

