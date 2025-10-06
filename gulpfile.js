/* Final Gulp build: Sass + PostCSS(autoprefixer) + BrowserSync */
const { src, dest, watch, series, parallel } = require('gulp');
const gulpSass = require('gulp-sass')(require('sass'));
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cssnano = require('cssnano');
const browserSync = require('browser-sync').create();
const plumber = require('gulp-plumber');

const paths = {
  html:  { src: 'src/**/*.html', dest: 'dist' },
  styles:{ src: 'src/scss/**/*.scss', entry: 'src/scss/main.scss', dest: 'dist/css' },
  images:{ src: 'src/img/**/*', dest: 'dist/img' },
  fonts: { src: 'src/fonts/**/*', dest: 'dist/fonts' }
};

function html(){ return src(paths.html.src).pipe(dest(paths.html.dest)).pipe(browserSync.stream()); }
function images(){ return src(paths.images.src).pipe(dest(paths.images.dest)).pipe(browserSync.stream()); }
function fonts(){ return src(paths.fonts.src).pipe(dest(paths.fonts.dest)).pipe(browserSync.stream()); }

function styles(){
  return src(paths.styles.entry)
    .pipe(plumber())
    .pipe(sourcemaps.init())
    .pipe(gulpSass({ outputStyle: 'expanded' }).on('error', gulpSass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(sourcemaps.write('.'))
    .pipe(dest(paths.styles.dest))
    .pipe(browserSync.stream());
}

function serve(){
  browserSync.init({ server: { baseDir: 'dist' }, open:false, notify:false });
  watch(paths.styles.src, styles);
  watch(paths.images.src, images);
  watch(paths.fonts.src, fonts);
  watch(paths.html.src, series(html)).on('change', browserSync.reload);
}

exports.build = series(parallel(html, images, fonts, styles));
exports.default = series(exports.build, serve);


/* Production CSS: minified */
function stylesProd(){
  return src(paths.styles.entry)
    .pipe(plumber())
    .pipe(gulpSass({ outputStyle: 'expanded' }).on('error', gulpSass.logError))
    .pipe(postcss([autoprefixer(), cssnano()]))
    .pipe(dest(paths.styles.dest));
}

exports['build:prod'] = series(parallel(html, images, fonts, stylesProd));
