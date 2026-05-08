const { execSync } = require('child_process')

const env = {
  ...process.env,
  PATH: 'C:\\Program Files\\nodejs;' + process.env.PATH,
  VERCEL_TOKEN: 'vca_14wZChIkwtpwwzFcTnAp7VVn9dexe8J8NdFp51YLJPOdRe6iAr0xcdcf',
}

process.chdir('C:\\Users\\AamirM\\Desktop\\glowboard')

try {
  console.log('Finding vercel...')
  const vercelPath = execSync('npm root -g', { env }).toString().trim() + '\\vercel\\dist\\index.js'
  console.log('Vercel at:', vercelPath)
  const out = execSync(`node "${vercelPath}" --prod --yes`, { env, stdio: 'inherit' })
} catch(e) {
  // try npx
  console.log('Trying npx...')
  try {
    execSync('npx vercel --prod --yes', { env, stdio: 'inherit' })
  } catch(e2) {
    console.error(e2.message)
  }
}
