// Después de `cap add android`: ícono, pantalla completa, vertical y versión.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
// Ícono viaja como base64 (texto) para poder subirse al repo
if (!existsSync("resources/icon.png") && existsSync("resources/icon.png.b64")) {
  writeFileSync("resources/icon.png", Buffer.from(readFileSync("resources/icon.png.b64", "utf8"), "base64"));
}
import sharp from "sharp";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const [maj, min, pat] = pkg.version.split(".").map(Number);
const versionCode = maj * 10000 + min * 100 + pat;

// Versión en build.gradle
let gradle = readFileSync("android/app/build.gradle", "utf8");
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`)
               .replace(/versionName\s+"[^"]*"/, `versionName "${pkg.version}"`);

// Firma de release estable, sin secretos de GitHub: la llave de desarrollo
// viaja en el repo como resources/signing-key.b64 y el workflow la decodifica
// a MAQUINITA_KEYSTORE_PATH. Contraseña de desarrollo conocida solo para este
// juego gratuito; variables de entorno la pueden sobreescribir.
if (!gradle.includes("maquinitaSigning")) {
  gradle = gradle.replace(/buildTypes\s*\{/, `signingConfigs {
        // maquinitaSigning
        release {
            storeFile file(System.getenv("MAQUINITA_KEYSTORE_PATH") ?: "maquinita.keystore")
            storePassword System.getenv("MAQUINITA_KEYSTORE_PASSWORD") ?: "maquinita-torito"
            keyAlias System.getenv("MAQUINITA_KEY_ALIAS") ?: "maquinita"
            keyPassword System.getenv("MAQUINITA_KEY_PASSWORD") ?: "maquinita-torito"
            storeType "PKCS12"
        }
    }
    buildTypes {`);
  gradle = gradle.replace(/(buildTypes\s*\{\s*release\s*\{)/, `$1
            signingConfig signingConfigs.release`);
}
writeFileSync("android/app/build.gradle", gradle);

// Manifiesto: vertical + tema pantalla completa
let manifest = readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");
if (!manifest.includes("screenOrientation")) {
  manifest = manifest.replace(/<activity([^>]*android:name="\.MainActivity")/,
    '<activity$1 android:screenOrientation="portrait"');
}
writeFileSync("android/app/src/main/AndroidManifest.xml", manifest);

// Tema fullscreen inmersivo
const stylesPath = "android/app/src/main/res/values/styles.xml";
let styles = readFileSync(stylesPath, "utf8");
if (!styles.includes("windowFullscreen")) {
  styles = styles.replace("</style>",
    '        <item name="android:windowFullscreen">true</item>\n' +
    '        <item name="android:windowNoTitle">true</item>\n    </style>');
  writeFileSync(stylesPath, styles);
}

// Nombre visible de la app: Toro Mania (mismo package id)
const stringsPath = "android/app/src/main/res/values/strings.xml";
if (existsSync(stringsPath)) {
  let strings = readFileSync(stringsPath, "utf8");
  strings = strings.replace(/(<string name="app_name">)[^<]*(<\/string>)/, "$1Toro Mania$2")
                   .replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, "$1Toro Mania$2");
  writeFileSync(stringsPath, strings);
}

// Íconos en todas las densidades
const sizes = { "mipmap-mdpi": 48, "mipmap-hdpi": 72, "mipmap-xhdpi": 96, "mipmap-xxhdpi": 144, "mipmap-xxxhdpi": 192 };
for (const [dir, size] of Object.entries(sizes)) {
  const base = `android/app/src/main/res/${dir}`;
  mkdirSync(base, { recursive: true });
  for (const name of ["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]) {
    await sharp("resources/icon.png").resize(size, size).png().toFile(`${base}/${name}`);
  }
}
console.log("Android preparado: v" + pkg.version + " (" + versionCode + "), ícono y pantalla completa OK");
