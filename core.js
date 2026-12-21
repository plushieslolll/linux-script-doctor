function repair(bytes) {
  if (bytes.includes(0)) throw Error("NUL byte detected. Choose a plain UTF-8 text file.")
  new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  const bom = bytes[0]===239 && bytes[1]===187 && bytes[2]===191
  const out = new Uint8Array(bytes.length)
  let n=0, pairs=0, loneCR=0
  for(let i=bom?3:0;i<bytes.length;i++){
    if(bytes[i]===13 && bytes[i+1]===10) pairs++
    else {
      if(bytes[i]===13) loneCR++
      out[n++]=bytes[i]
    }
  }
  return {data:out.slice(0,n),bom,pairs,loneCR,shebang:out[0]===35 && out[1]===33}
}

// Windows stops at a drive root, while WSL can walk out of the mount.
function checkRoot(relative) {
  if (/[\x00-\x1f:*?"<>|]/.test(relative))
    throw Error('This path contains a character unsupported in a Windows file name.')
  let depth = 0
  for (const part of relative.split('/')) {
    if (!part || part === '.') continue
    depth += part === '..' ? -1 : 1
    if (depth < 0) throw Error('Path goes above the drive root. Use a resolved path.')
  }
  return relative
}

function convert(path) {
  // Explorer's Copy as path surrounds each drive path with double quotes.
  const quoted = path.match(/^"([a-z]:[\\/][^"]*)"$/i)
  if (quoted) path = quoted[1]
  if (path.includes('"')) throw Error('Check the double quotes around this path.')
  if (/^[a-z]:[\\/]/i.test(path))
    return '/mnt/'+path[0].toLowerCase()+'/'+checkRoot(path.slice(3).replaceAll('\\','/'))
  const match = path.match(/^\/mnt\/([a-z])(?:\/(.*))?$/)
  if (match && !(match[2] || '').includes('\\'))
    return match[1].toUpperCase()+':\\'+checkRoot(match[2]||'').replaceAll('/','\\')
  throw Error('Expected a drive path or /mnt/<drive>/ path.')
}

if(typeof module!=='undefined') module.exports={repair,convert}
