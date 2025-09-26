<?php
// Test if all required files exist
$required_files = [
	'includes/class-glass-tryon-ar.php',
	'includes/class-glass-tryon-ar-loader.php',
	'includes/class-glass-tryon-ar-i18n.php',
	'includes/class-glass-tryon-ar-activator.php',
	'includes/class-glass-tryon-ar-deactivator.php',
	'admin/class-glass-tryon-ar-admin.php',
	'public/class-glass-tryon-ar-public.php'
];

echo "<h3>Checking required files:</h3>";
foreach ($required_files as $file) {
	$full_path = __DIR__ . '/' . $file;
	if (file_exists($full_path)) {
		echo "✅ $file exists<br>";
	} else {
		echo "❌ $file MISSING<br>";
	}
}