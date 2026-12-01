const fs = require('fs');
const path = require('path');

const timestamp = Date.now();
const configs = {
    es: {
        title: "Apostolado del Oratorio de Nuestra Señora de Fátima",
        description: "Reza el Santo Rosario con las oraciones en español y los misterios de cada día.",
        lang: "es",
        outputPath: "dist/index.html",
        shortTitle: "Oratorio",
        assetPath: "" 
    },
    en: {
        title: "Oratory apostolate of Our Lady of Fatima",
        description: "Pray the Holy Rosary with prayers in English and the mysteries of each day.",
        lang: "en",
        outputPath: "dist/en/index.html",
        shortTitle: "Oratory",
        assetPath: "../" 
    }
};

function copyFolderSync(from, to) {
    if (!fs.existsSync(to)) fs.mkdirSync(to, { recursive: true });
    fs.readdirSync(from).forEach(element => {
        if (fs.lstatSync(path.join(from, element)).isDirectory()) {
            copyFolderSync(path.join(from, element), path.join(to, element));
        } else {
            fs.copyFileSync(path.join(from, element), path.join(to, element));
        }
    });
}

function build() {
    const packagePath = path.join(__dirname, '..', 'package.json');
    const packageData = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    const versionParts = /^(\d+)\.(\d+)\.(\d+)$/.exec(packageData.version);
    if (!versionParts) throw new Error('App version must use major.minor.patch format in package.json.');
    const version = `${versionParts[1]}.${versionParts[2]}.${BigInt(versionParts[3]) + 1n}`;
    const lockPath = path.join(__dirname, '..', 'package-lock.json');
    const lockData = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath, 'utf8')) : null;
    const distDir = 'dist';
    
    // 1. Clean and create dist directory
    if (fs.existsSync(distDir)) {
        fs.rmSync(distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(distDir);

    // 2. Copy Assets
    console.log('🚚 Copying assets...');
    copyFolderSync('css', path.join(distDir, 'css'));
    copyFolderSync('js', path.join(distDir, 'js'));
    copyFolderSync('vendor', path.join(distDir, 'vendor'));
    copyFolderSync('images', path.join(distDir, 'images'));
    
    if (fs.existsSync('favicon.png')) {
        fs.copyFileSync('favicon.png', path.join(distDir, 'favicon.png'));
    }

    // 3. Generate HTML files from template
    const templatePath = path.join(__dirname, '..', 'index.template.html');
    const template = fs.readFileSync(templatePath, 'utf8');

    Object.entries(configs).forEach(([lang, config]) => {
        let output = template
            .replace(/{{LANG}}/g, config.lang)
            .replace(/{{TITLE}}/g, config.title)
            .replace(/{{DESCRIPTION}}/g, config.description)
            .replace(/{{VERSION}}/g, version)
            .replace(/{{TIMESTAMP}}/g, timestamp)
            .replace(/{{SHORT_TITLE}}/g, config.shortTitle || config.title)
            .replace(/{{ASSET_PATH}}/g, config.assetPath);

        const outputDir = path.dirname(config.outputPath);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        fs.writeFileSync(config.outputPath, output);
        console.log(`✅ Built ${config.outputPath}`);
    });

    packageData.version = version;
    fs.writeFileSync(packagePath, JSON.stringify(packageData, null, 2) + '\n');
    if (lockData) {
        lockData.version = version;
        if (lockData.packages?.['']) lockData.packages[''].version = version;
        fs.writeFileSync(lockPath, JSON.stringify(lockData, null, 2) + '\n');
    }
    console.log(`\n🚀 Build ${version} complete! Files are in the /dist folder.`);
}

build();
