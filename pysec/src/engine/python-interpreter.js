/* ==================================================================
   محرك بايثون حقيقي (Mini Python Interpreter) — يعمل بالكامل هنا
   ================================================================== */
/* ===================== Mini Python Interpreter (pure JS) ===================== */

/* ---------- Value constructors ---------- */
const PyNone = {t:'none'};
function PyInt(n){ return {t:'int', v: Math.trunc(n)}; }
function PyFloat(n){ return {t:'float', v:n}; }
function PyStr(s){ return {t:'str', v:s}; }
function PyBool(b){ return {t:'bool', v:!!b}; }
function PyList(arr){ return {t:'list', v:arr}; }
function PyTuple(arr){ return {t:'tuple', v:arr}; }
function PySet(arr){
  const seen = []; const out = [];
  for(const item of arr){ const k = pyKey(item); if(!seen.includes(k)){ seen.push(k); out.push(item); } }
  return {t:'set', v:out};
}
function PyDict(pairs){ return {t:'dict', v:pairs}; } // pairs: array of [keyVal, valVal]
function PyRange(start, stop, step){ return {t:'range', start, stop, step}; }
function PyBytes(s){ return {t:'bytes', v:s}; }
function PyType(name){ return {t:'type', name}; }
function PyModule(name, attrs){ return {t:'module', name, attrs}; }
function PyFunc(opts){ return {t:'func', ...opts}; }
function PyClass(opts){ return {t:'class', ...opts}; }
function PyInstance(cls){ return {t:'instance', cls, attrs:new Map()}; }
function PyBoundMethod(self, func){ return {t:'boundmethod', self, func}; }

function pyKey(v){
  switch(v.t){
    case 'str': return 's:'+v.v;
    case 'int': return 'i:'+v.v;
    case 'float': return 'i:'+v.v; // numeric cross-equality approx
    case 'bool': return 'i:'+(v.v?1:0);
    case 'none': return 'n';
    case 'tuple': return 't:'+v.v.map(pyKey).join(',');
    default: throw pyErr('TypeError', 'unhashable type');
  }
}

/* ---------- Errors / control-flow signals ---------- */
class ReturnSig{ constructor(v){ this.value=v; } }
class BreakSig{}
class ContinueSig{}
class PyException extends Error{
  constructor(excType, message, pyVal){ super(message); this.excType=excType; this.pyVal=pyVal; }
}
function pyErr(type, msg){ return new PyException(type, msg); }

/* ---------- Python format-spec mini language, % formatting, str.format ---------- */
function _group(digits, sep){ return digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep); }
function _fmtExp(x, prec, upper){
  let s = x.toExponential(prec); s = s.replace(/e([+-])(\d)$/, 'e$10$2');
  return upper ? s.toUpperCase() : s;
}
function _fmtG(x, prec, alt){
  if(prec === 0) prec = 1;
  if(x === 0) return alt ? (0).toFixed(prec-1) : '0';
  const exp = Math.floor(Math.log10(Math.abs(x)));
  const e = Number(x.toExponential(prec-1).split('e')[1]);
  let s;
  if(e < -4 || e >= prec){ s = x.toExponential(prec-1); if(!alt) s = s.replace(/\.?0+e/, 'e'); s = s.replace(/e([+-])(\d)$/, 'e$10$2'); }
  else { s = x.toFixed(Math.max(0, prec-1-e)); if(!alt && s.indexOf('.')>=0) s = s.replace(/\.?0+$/, ''); }
  return s;
}
function formatSpec(v, spec){
  spec = spec || '';
  const m = /^(?:([\s\S])?([<>=^]))?([+\- ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGnosxX%])?$/.exec(spec);
  if(!m) throw pyErr('ValueError','Invalid format specifier');
  let [, fill, align, sign, alt, zero, width, grp, prec, type] = m;
  width = width ? parseInt(width,10) : 0; prec = (prec!==undefined) ? parseInt(prec,10) : null;
  const isNum = (v.t==='int'||v.t==='float'||v.t==='bool');
  let body, signStr = '', prefix = '';
  if(!isNum || type==='s'){
    if(type && type!=='s') throw pyErr('ValueError',"Unknown format code '"+type+"' for object of type '"+typeName(v)+"'");
    if(isNum && type==='s') throw pyErr('ValueError',"Unknown format code 's' for object of type '"+typeName(v)+"'");
    body = pyStr(v); if(prec!==null) body = [...body].slice(0,prec).join('');
    if(!align) align = '<';
    if(zero && !fill){ fill = '0'; }
  } else {
    let n = numOf(v);
    const isFloatVal = v.t==='float';
    if(type===undefined) type = isFloatVal ? '' : 'd';
    if((type==='d'||type==='n') && isFloatVal) throw pyErr('ValueError',"Unknown format code '"+type+"' for object of type 'float'");
    if('bcoxX'.includes(type) && type!=='' && isFloatVal) throw pyErr('ValueError',"Unknown format code '"+type+"' for object of type 'float'");
    const neg = n < 0 || Object.is(n,-0);
    const a = Math.abs(n);
    if(!Number.isFinite(a) && !Number.isNaN(a)){ body = (type==='F'||type==='E'||type==='G') ? 'INF' : 'inf'; }
    else if(Number.isNaN(a)){ body = 'nan'; }
    else if(type==='d'||type==='n'){ body = String(Math.trunc(a)); if(grp) body = _group(body, grp); }
    else if(type==='b'||type==='o'||type==='x'||type==='X'){
      const base = type==='b'?2:type==='o'?8:16; body = Math.trunc(a).toString(base); if(type==='X') body = body.toUpperCase();
      if(alt) prefix = '0'+type; if(grp) body = body.replace(/\B(?=([0-9a-fA-F]{4})+(?![0-9a-fA-F]))/g,'_');
    }
    else if(type==='c'){ body = String.fromCodePoint(n); }
    else if(type==='f'||type==='F'){ body = a.toFixed(prec===null?6:prec); if(grp){ const [ip,fp]=body.split('.'); body=_group(ip,grp)+(fp!==undefined?'.'+fp:''); } if(alt && prec===0) body+='.'; }
    else if(type==='e'||type==='E'){ body = _fmtExp(a, prec===null?6:prec, type==='E'); }
    else if(type==='g'||type==='G'){ body = _fmtG(a, prec===null?6:prec, !!alt); if(type==='G') body = body.toUpperCase(); if(grp){ const [ip,fp]=body.split('.'); body=_group(ip,grp)+(fp!==undefined?'.'+fp:''); } }
    else if(type==='%'){ body = (a*100).toFixed(prec===null?6:prec)+'%'; }
    else { // '' with float
      if(prec===null) body = fmtFloat(a); else body = _fmtG(a, prec, false);
      if(prec!==null && !/[.e]/.test(body) && /^\d+$/.test(body)) body += '.0';
      if(grp){ const [ip,fp]=body.split('.'); body=_group(ip,grp)+(fp!==undefined?'.'+fp:''); }
    }
    signStr = neg ? '-' : (sign==='+' ? '+' : (sign===' ' ? ' ' : ''));
    if(zero && !align){ fill = fill || '0'; align = '='; }
    if(!align) align = '>';
  }
  fill = fill || ' ';
  const total = signStr.length + prefix.length + [...body].length;
  const pad = Math.max(0, width - total);
  if(align==='<') return signStr+prefix+body+fill.repeat(pad);
  if(align==='>') return fill.repeat(pad)+signStr+prefix+body;
  if(align==='^'){ const l = Math.floor(pad/2); return fill.repeat(l)+signStr+prefix+body+fill.repeat(pad-l); }
  return signStr+prefix+fill.repeat(pad)+body; // '='
}
function pyPercent(fmt, arg){
  const isTuple = arg.t==='tuple'; const args = isTuple ? arg.v : [arg]; let ai = 0;
  const re = /%(?:\(([^)]*)\))?([#0\- +]*)(\*|\d+)?(?:\.(\*|\d+))?[hlL]?([diouxXeEfFgGcrsa%])/g;
  const out = fmt.replace(re, (m0, key, flags, w, pr, type) => {
    if(type==='%') return '%';
    let val;
    if(key!==undefined){
      if(arg.t!=='dict') throw pyErr('TypeError','format requires a mapping');
      const f = arg.v.find(([k]) => k.t==='str' && k.v===key); if(!f) throw pyErr('KeyError', "'"+key+"'"); val = f[1];
    } else {
      if(w==='*'){ w = String(numOf(args[ai++])); }
      if(pr==='*'){ pr = String(numOf(args[ai++])); }
      if(ai >= args.length) throw pyErr('TypeError','not enough arguments for format string');
      val = args[ai++];
    }
    let spec = '';
    if(flags.includes('-')) spec += '<';
    if(flags.includes('+')) spec += '+'; else if(flags.includes(' ')) spec += ' ';
    if(flags.includes('#')) spec += '#';
    if(flags.includes('0') && !flags.includes('-')) spec += '0';
    if(w) spec += w; if(pr!==undefined) spec += '.'+pr;
    if(type==='s'||type==='r'||type==='a'){ const sv = PyStr(type==='s' ? pyStr(val) : pyRepr(val)); return formatSpec(sv, spec+'s'.slice(0,0)); }
    if(type==='c') return formatSpec(val.t==='str'?val:PyStr(String.fromCodePoint(numOf(val))), spec);
    if(!isNum(val)) throw pyErr('TypeError','%'+type+' format: a real number is required, not '+typeName(val));
    if('diu'.includes(type)){ return formatSpec(PyInt(Math.trunc(numOf(val))), spec+'d'); }
    return formatSpec(val, spec+type);
  });
  if(key_unused(arg, isTuple, ai, args)) throw pyErr('TypeError','not all arguments converted during string formatting');
  return out;
}
function key_unused(arg, isTuple, ai, args){ return arg.t!=='dict' && ai < args.length; }
function _fieldGet(name, args, kwargs, state){
  const m = /^([^.\[]*)((?:\.[^.\[]+|\[[^\]]*\])*)$/.exec(name);
  if(!m) throw pyErr('ValueError','invalid format field');
  let head = m[1], val;
  if(head===''){ if(state.manual) throw pyErr('ValueError','cannot switch from manual field specification to automatic field numbering'); state.auto = true; head = String(state.i++); }
  if(/^\d+$/.test(head)){ if(state.auto && m[1]!=='') throw pyErr('ValueError','cannot switch from automatic field numbering to manual field specification'); if(m[1]!=='') state.manual = true; const n = parseInt(head,10); if(n >= args.length) throw pyErr('IndexError','Replacement index '+n+' out of range for positional args tuple'); val = args[n]; }
  else { if(!Object.prototype.hasOwnProperty.call(kwargs, head)) throw pyErr('KeyError', "'"+head+"'"); val = kwargs[head]; }
  const re = /\.([^.\[]+)|\[([^\]]*)\]/g; let mm;
  while((mm = re.exec(m[2]))){
    if(mm[1]!==undefined) val = getAttr(val, mm[1]);
    else {
      const k = mm[2];
      if(val.t==='dict'){ const key = /^\d+$/.test(k) ? PyInt(parseInt(k,10)) : PyStr(k); const f = val.v.find(([kk]) => pyEquals(kk,key)); if(!f) throw pyErr('KeyError', pyRepr(key)); val = f[1]; }
      else { const arr = val.t==='str' ? [...val.v] : val.v; let idx = parseInt(k,10); if(idx<0) idx += arr.length; if(!(idx>=0 && idx<arr.length)) throw pyErr('IndexError', typeName(val)+' index out of range'); val = val.t==='str' ? PyStr(arr[idx]) : arr[idx]; }
    }
  }
  return val;
}
function strFormat(fmt, args, kwargs, state){
  state = state || {i:0, auto:false, manual:false};
  let out = '', i = 0;
  while(i < fmt.length){
    const c = fmt[i];
    if(c==='{' && fmt[i+1]==='{'){ out += '{'; i += 2; continue; }
    if(c==='}' && fmt[i+1]==='}'){ out += '}'; i += 2; continue; }
    if(c==='}') throw pyErr('ValueError',"Single '}' encountered in format string");
    if(c==='{'){
      let depth = 1, j = i+1;
      while(j < fmt.length && depth>0){ if(fmt[j]==='{') depth++; else if(fmt[j]==='}') depth--; j++; }
      if(depth>0) throw pyErr('ValueError',"expected '}' before end of string");
      const field = fmt.slice(i+1, j-1);
      let k = 0; while(k < field.length && field[k]!=='!' && field[k]!==':') { if(field[k]==='[') { while(k<field.length && field[k]!==']') k++; } k++; }
      let name = field.slice(0,k), conv = null, spec = '';
      let rest = field.slice(k);
      if(rest[0]==='!'){ conv = rest[1]; rest = rest.slice(2); }
      if(rest[0]===':') spec = rest.slice(1);
      let val = _fieldGet(name, args, kwargs, state);
      if(conv==='r'||conv==='a') val = PyStr(pyRepr(val)); else if(conv==='s') val = PyStr(pyStr(val));
      if(spec.includes('{')) spec = strFormat(spec, args, kwargs, state);
      out += formatSpec(val, spec);
      i = j; continue;
    }
    out += c; i++;
  }
  return out;
}

/* ---------- repr / str formatting ---------- */
function typeName(v){
  switch(v.t){
    case 'int': return 'int'; case 'float': return 'float'; case 'str': return 'str';
    case 'bool': return 'bool'; case 'none': return 'NoneType'; case 'list': return 'list';
    case 'dict': return 'dict'; case 'tuple': return 'tuple'; case 'set': return 'set';
    case 'func': return 'function'; case 'range': return 'range'; case 'bytes': return 'bytes';
    case 'class': return 'type'; case 'module': return 'module';
    case 'instance': return v.cls.name;
    default: return v.t;
  }
}
function pyRepr(v){
  switch(v.t){
    case 'instance': { const rm = findMethodInMRO(v.cls,'__repr__'); if(rm){ return pyStr(callFunction(rm,[v],{})); } if(v.cls.isDataclass||v.cls.isEnumClass||EXC_CLASSES[v.cls.name]===v.cls){ if(EXC_CLASSES[v.cls.name]===v.cls) return v.cls.name+'('+(v.attrs.get('args')?v.attrs.get('args').v.map(pyRepr).join(', '):'')+')'; return pyStr(v); } return '<__main__.'+v.cls.name+' object>'; }
    case 'str': {
      const s = v.v; const q = (s.includes("'") && !s.includes('"')) ? '"' : "'"; let o = '';
      for(const ch of s){ const c = ch.codePointAt(0);
        if(ch==='\\') o+='\\\\'; else if(ch===q) o+='\\'+q; else if(ch==='\n') o+='\\n'; else if(ch==='\r') o+='\\r'; else if(ch==='\t') o+='\\t';
        else if(c<32||c===127) o+='\\x'+c.toString(16).padStart(2,'0'); else o+=ch; }
      return q+o+q;
    }
    case 'bytes': return bytesRepr(v.v);
    default: return pyStr(v);
  }
}
function fmtFloat(n){ return pyFloatRepr(n); }
function pyStr(v, seen){
  switch(v.t){
    case 'int': return String(v.v);
    case 'float': return fmtFloat(v.v);
    case 'str': return v.v;
    case 'bool': return v.v ? 'True' : 'False';
    case 'none': return 'None';
    case 'bytes': return bytesRepr(v.v);
    case 'iterator': return v.gen ? '<generator object>' : '<list_iterator object>';
    case 'list': return '[' + v.v.map(pyRepr).join(', ') + ']';
    case 'tuple': return v.v.length===1 ? '(' + pyRepr(v.v[0]) + ',)' : '(' + v.v.map(pyRepr).join(', ') + ')';
    case 'set': return v.v.length===0 ? 'set()' : '{' + v.v.map(pyRepr).join(', ') + '}';
    case 'dict': { const body='{' + v.v.map(([k,val]) => pyRepr(k) + ': ' + pyRepr(val)).join(', ') + '}'; if(v.kind==='Counter') return 'Counter('+body+')'; if(v.kind==='defaultdict') return 'defaultdict('+(v.factory?"<class '"+(Object.keys(BUILTINS).find(k=>BUILTINS[k]===v.factory)||'?')+"'>":'None')+', '+body+')'; return body; }
    case 'range': {
      const parts = [v.start, v.stop]; if(v.step!==1) parts.push(v.step);
      return 'range(' + parts.join(', ') + ')';
    }
    case 'type': return "<class '" + v.name + "'>";
    case 'func': return '<function ' + (v.name||'<lambda>') + '>';
    case 'class': return "<class '__main__." + v.name + "'>";
    case 'module': return "<module '" + v.name + "'>";
    case 'instance': {
      const strMethod = findMethodInMRO(v.cls, '__str__');
      if(strMethod){
        const r = callFunction(strMethod, [v], {});
        return pyStr(r);
      }
      if(v.cls.isEnumClass){
        return v.cls.name + '.' + pyStr(v.attrs.get('name'));
      }
      if(v.cls.isDataclass){
        const parts = (v.cls.fields||[]).map(f => f + '=' + pyRepr(v.attrs.get(f)));
        return v.cls.name + '(' + parts.join(', ') + ')';
      }
      { const rm = findMethodInMRO(v.cls,'__repr__'); if(rm) return pyStr(callFunction(rm,[v],{})); }
      return '<__main__.' + v.cls.name + ' object>';
    }
    case 'matchobj': return v.matched ? `<re.Match object; span=(${v.start}, ${v.end}), match='${v.text}'>` : 'None';
    default: return String(v.v);
  }
}
function pyTruthy(v){
  switch(v.t){
    case 'int': return v.v !== 0;
    case 'float': return v.v !== 0;
    case 'bool': return v.v;
    case 'str': return v.v.length > 0;
    case 'none': return false;
    case 'list': case 'tuple': case 'set': return v.v.length > 0;
    case 'dict': return v.v.length > 0;
    default: return true;
  }
}
function numOf(v){
  if(v.t==='int' || v.t==='float') return v.v;
  if(v.t==='bool') return v.v?1:0;
  throw pyErr('TypeError', "unsupported operand type: '"+typeName(v)+"'");
}
function isNum(v){ return v.t==='int'||v.t==='float'||v.t==='bool'; }
function numResult(a,b,val){ return (a.t==='float'||b.t==='float') ? PyFloat(val) : PyInt(val); }

function pyEquals(a,b){
  if(isNum(a) && isNum(b)) return numOf(a)===numOf(b);
  if(a.t!==b.t) return false;
  switch(a.t){
    case 'str': return a.v===b.v;
    case 'none': return true;
    case 'list': case 'tuple':
      if(a.v.length!==b.v.length) return false;
      for(let i=0;i<a.v.length;i++) if(!pyEquals(a.v[i],b.v[i])) return false;
      return true;
    case 'dict':
      if(a.v.length!==b.v.length) return false;
      for(const [k,val] of a.v){
        const found = b.v.find(([k2]) => pyEquals(k,k2));
        if(!found || !pyEquals(val, found[1])) return false;
      }
      return true;
    case 'set':
      if(a.v.length!==b.v.length) return false;
      return a.v.every(x => b.v.some(y=>pyEquals(x,y)));
    case 'instance': {
      if(a===b) return true;
      const eq = findMethodInMRO(a.cls, '__eq__');
      if(eq) return pyTruthy(callFunction(eq, [a,b], {}));
      if(a.cls!==b.cls || !a.cls.isDataclass) return false;
      return (a.cls.fields||[]).every(f => pyEquals(a.attrs.get(f), b.attrs.get(f)));
    }
    case 'type': return a.name===b.name;
    case 'range': return a.start===b.start && a.stop===b.stop && a.step===b.step;
    default: return a.v===undefined ? a===b : a.v===b.v;
  }
}
/* identity (`is`): singletons/ints/strs compare by value (CPython caches small ints & interns strings), everything else by reference */
function pyIs(a,b){
  if(a===b) return true;
  if(a.t==='type' && b.t!=='type') return typeRefersTo(a,b);
  if(b.t==='type' && a.t!=='type') return typeRefersTo(b,a);
  if(a.t!==b.t) return false;
  switch(a.t){
    case 'none': return true;
    case 'bool': case 'int': case 'float': case 'str': return a.v===b.v;
    case 'type': return a.name===b.name;
    default: return false;
  }
}
function typeRefersTo(ty, other){
  if(other.t==='class') return ty.name==='__main__.'+other.name;
  if(other.t==='builtin'){ const k = builtinTypeKey(other); return k!==null && ty.name===k; }
  return false;
}
function pyCompare(a,b){
  if(isNum(a) && isNum(b)){ const x=numOf(a),y=numOf(b); return x<y?-1:x>y?1:0; }
  if(a.t==='str' && b.t==='str') return a.v<b.v?-1:a.v>b.v?1:0;
  if((a.t==='list'||a.t==='tuple') && a.t===b.t){
    const n = Math.min(a.v.length,b.v.length);
    for(let i=0;i<n;i++){ const c = pyCompare(a.v[i],b.v[i]); if(c!==0) return c; }
    return a.v.length - b.v.length;
  }
  throw pyErr('TypeError', "'<' not supported between instances of '"+typeName(a)+"' and '"+typeName(b)+"'");
}

/* ---------- Tokenizer ---------- */
const KEYWORDS = new Set(['if','elif','else','for','in','while','def','return','break','continue','pass',
  'import','from','as','class','try','except','finally','raise','and','or','not','True','False','None',
  'lambda','assert','global','is','yield','async','await','with']);

function tokenize(src){
  const toks = [];
  let i=0; const n=src.length;
  while(i<n){
    const c = src[i];
    if(c===' '||c==='\t'){ i++; continue; }
    if(c==='#'){ break; }
    if(/[0-9]/.test(c) || (c==='.' && /[0-9]/.test(src[i+1]||''))){
      let j=i; let isFloat=false;
      const pre = src.slice(i,i+2).toLowerCase();
      if(pre==='0x'||pre==='0b'||pre==='0o'){
        j=i+2; while(j<n && /[0-9a-fA-F_]/.test(src[j])) j++;
        toks.push({type:'NUM', value: src.slice(i,j), num: parseInt(src.slice(i+2,j).replace(/_/g,''), pre==='0x'?16:pre==='0b'?2:8), isFloat:false}); i=j; continue;
      }
      while(j<n && /[0-9_]/.test(src[j])) j++;
      if(src[j]==='.'){ isFloat=true; j++; while(j<n && /[0-9_]/.test(src[j])) j++; }
      if((src[j]==='e'||src[j]==='E') && /[0-9]|[+-][0-9]/.test(src.slice(j+1,j+3))){ isFloat=true; j+=2; while(j<n && /[0-9]/.test(src[j])) j++; }
      const txt = src.slice(i,j).replace(/_/g,'');
      toks.push({type:'NUM', value: txt, num: isFloat?parseFloat(txt):parseInt(txt,10), isFloat}); i=j; continue;
    }
    if(/[A-Za-z_\u0600-\u06FF]/.test(c)){
      let j=i;
      while(j<n && /[A-Za-z0-9_\u0600-\u06FF]/.test(src[j])) j++;
      const word = src.slice(i,j);
      // f-string / r-string prefix
      if(/^(f|r|b|rb|br|fr|rf)$/i.test(word) && (src[j]==='"'||src[j]==="'")){
        const isF = /f/i.test(word), isRaw = /r/i.test(word), isB = /b/i.test(word);
        const strTok = readString(src, j, isF, isRaw); if(isB) strTok.tok.isBytes = true;
        toks.push(strTok.tok); i = strTok.next; continue;
      }
      toks.push({type: KEYWORDS.has(word) ? 'KW' : 'NAME', value: word}); i=j; continue;
    }
    if(c==='"'||c==="'"){
      const strTok = readString(src, i, false);
      toks.push(strTok.tok); i = strTok.next; continue;
    }
    const three = src.slice(i,i+3);
    if(three==='**='){ toks.push({type:'OP',value:'**='}); i+=3; continue; }
    const two = src.slice(i,i+2);
    if(['**','//','==','!=','<=','>=','+=','-=','*=','/=','->','<<','>>','%=','|=','&=','^='].includes(two)){
      toks.push({type:'OP', value:two}); i+=2; continue;
    }
    if('+-*/%()[]{},:.=<>^|&~'.includes(c)){ toks.push({type:'OP', value:c}); i++; continue; }
    i++; // skip unknown char
  }
  toks.push({type:'END'});
  return toks;
}
function readString(src, start, isF, isRaw){
  const quote = src[start];
  let triple = src.slice(start,start+3)===quote+quote+quote;
  let i = start + (triple?3:1);
  let content = '';
  const endSeq = triple ? quote+quote+quote : quote;
  while(i<src.length){
    if(src.slice(i,i+endSeq.length)===endSeq){ i+=endSeq.length; break; }
    if(src[i]==='\\' && isRaw){ content += src[i] + (src[i+1]||''); i+=2; continue; }
    if(src[i]==='\\'){
      const nx = src[i+1];
      if(nx==='\n'){ i+=2; continue; }
      if(nx==='x' && /^[0-9a-fA-F]{2}$/.test(src.slice(i+2,i+4))){ content += String.fromCharCode(parseInt(src.slice(i+2,i+4),16)); i+=4; continue; }
      if(nx==='u' && /^[0-9a-fA-F]{4}$/.test(src.slice(i+2,i+6))){ content += String.fromCharCode(parseInt(src.slice(i+2,i+6),16)); i+=6; continue; }
      const map = {n:'\n', t:'\t', '\\':'\\', "'":"'", '"':'"', r:'\r', '0':'\0', a:'\x07', b:'\b', f:'\f', v:'\v'};
      content += (map[nx] !== undefined) ? map[nx] : ('\\'+nx);
      i+=2; continue;
    }
    content += src[i]; i++;
  }
  return { tok: {type:'STR', value:content, isF, isRaw:!!isRaw}, next:i };
}

/* ---------- Expression Parser (Pratt-ish recursive descent) ---------- */
function ExprParser(tokens){
  function parseCompClauses(condParser){
    const clauses=[];
    while(atKW('for')){
      next(); const vars=[next().value];
      while(atOP(',')){ next(); vars.push(next().value); }
      if(!atKW('in')) throw pyErr('SyntaxError','expected in');
      next(); const iter = parseOr(); const conds=[];
      while(atKW('if')){ next(); conds.push(condParser()); }
      clauses.push({vars, iter, conds});
    }
    return clauses;
  }
  let pos = 0;
  function peek(){ return tokens[pos]; }
  function at(type,value){ const t=peek(); return t.type===type && (value===undefined || t.value===value); }
  function atKW(value){ return at('KW', value); }
  function atOP(value){ return at('OP', value); }
  function next(){ return tokens[pos++]; }
  function expectOP(v){ if(!atOP(v)) throw pyErr('SyntaxError','expected "'+v+'"'); return next(); }

  function parseExpr(){ return parseTernaryOr(); }

  function parseTernaryOr(){
    if(atKW('lambda')) return parseLambda();
    let expr = parseOr();
    if(atKW('if')){
      next(); const cond = parseTernaryOr();
      if(!atKW('else')) throw pyErr('SyntaxError','expected else in conditional expression');
      next(); const elseExpr = parseTernaryOr();
      return {k:'ifexp', cond, then:expr, else:elseExpr};
    }
    return expr;
  }
  function parseLambda(){
    next(); // 'lambda'
    const params=[];
    while(!atOP(':')){
      const name = next().value;
      let def=null;
      if(atOP('=')){ next(); def = parseTernaryOr(); }
      params.push({name, def});
      if(atOP(',')) next(); else break;
    }
    expectOP(':');
    const body = parseTernaryOr();
    return {k:'lambda', params, body};
  }
  function parseOr(){
    let left = parseAnd();
    while(atKW('or')){ next(); const right=parseAnd(); left={k:'or',left,right}; }
    return left;
  }
  function parseAnd(){
    let left = parseNot();
    while(atKW('and')){ next(); const right=parseNot(); left={k:'and',left,right}; }
    return left;
  }
  function parseNot(){
    if(atKW('not')){ next(); return {k:'not', expr: parseNot()}; }
    return parseCompare();
  }
  function parseCompare(){
    let left = parseBitOr();
    const ops = ['==','!=','<','>','<=','>='];
    const chain = [left];
    const chainOps = [];
    while(true){
      if(peek().type==='OP' && ops.includes(peek().value)){
        const op = next().value; const right = parseBitOr(); chain.push(right); chainOps.push({op, kind:'cmp'});
      } else if(atKW('in')){ next(); const right = parseBitOr(); chain.push(right); chainOps.push({op:'in', kind:'in', neg:false}); }
      else if(atKW('not') && tokens[pos+1] && tokens[pos+1].type==='KW' && tokens[pos+1].value==='in'){
        next(); next(); const right = parseBitOr(); chain.push(right); chainOps.push({op:'in', kind:'in', neg:true});
      } else if(atKW('is')){
        next(); let neg = false; if(atKW('not')){ next(); neg = true; }
        const right = parseBitOr(); chain.push(right); chainOps.push({op:'is', kind:'is', neg});
      } else break;
    }
    if(chainOps.length===0) return left;
    if(chainOps.length===1){
      const c = chainOps[0];
      if(c.kind==='in') return {k:'in', left:chain[0], right:chain[1], neg:c.neg};
      if(c.kind==='is') return {k:'is', left:chain[0], right:chain[1], neg:c.neg};
      return {k:'cmp', op:c.op, left:chain[0], right:chain[1]};
    }
    return {k:'chaincmp', operands: chain, ops: chainOps};
  }
  function parseBitOr(){
    let left = parseBitXor();
    while(atOP('|')){ next(); const right=parseBitXor(); left={k:'binop',op:'|',left,right}; }
    return left;
  }
  function parseBitXor(){
    let left = parseBitAnd();
    while(atOP('^')){ next(); const right=parseBitAnd(); left={k:'binop',op:'^',left,right}; }
    return left;
  }
  function parseBitAnd(){
    let left = parseShift();
    while(atOP('&')){ next(); const right=parseShift(); left={k:'binop',op:'&',left,right}; }
    return left;
  }
  function parseShift(){
    let left = parseAddSub();
    while(atOP('<<')||atOP('>>')){ const op=next().value; const right=parseAddSub(); left={k:'binop',op,left,right}; }
    return left;
  }
  function parseAddSub(){
    let left = parseMulDiv();
    while(atOP('+')||atOP('-')){ const op=next().value; const right=parseMulDiv(); left={k:'binop',op,left,right}; }
    return left;
  }
  function parseMulDiv(){
    let left = parseUnary();
    while(atOP('*')||atOP('/')||atOP('//')||atOP('%')){ const op=next().value; const right=parseUnary(); left={k:'binop',op,left,right}; }
    return left;
  }
  function parseUnary(){
    if(atOP('-')){ next(); return {k:'neg', expr: parseUnary()}; }
    if(atOP('~')){ next(); return {k:'binop', op:'^', left: parseUnary(), right:{k:'num', value:-1, isFloat:false}}; }
    if(atOP('+')){ next(); return parseUnary(); }
    if(atKW('await')){ next(); return parseUnary(); }
    return parsePower();
  }
  function parsePower(){
    let base = parsePostfix();
    if(atOP('**')){ next(); const exp = parseUnary(); return {k:'binop', op:'**', left:base, right:exp}; }
    return base;
  }
  function parsePostfix(){
    let expr = parseAtom();
    while(true){
      if(atOP('(')){
        next();
        const args=[]; const kwargs={};
        while(!atOP(')')){
          if(peek().type==='NAME' && tokens[pos+1] && tokens[pos+1].type==='OP' && tokens[pos+1].value==='=' &&
             !(tokens[pos+2] && tokens[pos+2].type==='OP' && tokens[pos+2].value==='=')){
            const kw = next().value; next(); kwargs[kw] = parseTernaryOr();
          } else if(atOP('**')){ next(); args.push({spread:'kwargs', expr: parseTernaryOr()}); }
          else if(atOP('*')){ next(); args.push({spread:true, expr: parseTernaryOr()}); }
          else {
            const first = parseTernaryOr();
            if(atKW('for')){
              const clauses = parseCompClauses(parseOr);
              args.push({spread:false, expr: {k:'listcomp', expr:first, clauses}});
            } else {
              args.push({spread:false, expr: first});
            }
          }
          if(atOP(',')) next(); else break;
        }
        expectOP(')');
        expr = {k:'call', callee: expr, args, kwargs};
      } else if(atOP('[')){
        next();
        let start=null, stop=null, step=null, isSlice=false;
        if(!atOP(':')) start = parseTernaryOr();
        if(atOP(':')){
          isSlice = true; next();
          if(!atOP(':') && !atOP(']')) stop = parseTernaryOr();
          if(atOP(':')){ next(); if(!atOP(']')) step = parseTernaryOr(); }
        }
        expectOP(']');
        expr = {k:'subscript', obj:expr, start, stop, step, isSlice};
      } else if(atOP('.')){
        next(); const name = next().value;
        expr = {k:'attr', obj:expr, name};
      } else break;
    }
    return expr;
  }
  function parseAtom(){
    const t = peek();
    if(t.type==='NUM'){ next(); return {k:'num', value: t.num, isFloat:t.isFloat}; }
    if(t.type==='STR'){
      next();
      if(t.isBytes) return {k:'bytes', value:t.value};
      let node = {k:'str', value:t.value, isF:t.isF};
      while(peek().type==='STR' && !peek().isBytes){
        const u = next();
        if(!node.isF && !u.isF) node = {k:'str', value:node.value+u.value, isF:false};
        else node = {k:'binop', op:'+', left:node, right:{k:'str', value:u.value, isF:u.isF}};
      }
      return node;
    }
    if(atKW('True')){ next(); return {k:'bool', value:true}; }
    if(atKW('False')){ next(); return {k:'bool', value:false}; }
    if(atKW('None')){ next(); return {k:'none'}; }
    if(t.type==='NAME'){ next(); return {k:'name', name:t.value}; }
    if(atOP('(')){
      next();
      if(atOP(')')){ next(); return {k:'tuple', items:[]}; }
      const items=[parseItem()];
      let isTuple=false;
      while(atOP(',')){ isTuple=true; next(); if(atOP(')')) break; items.push(parseItem()); }
      expectOP(')');
      return isTuple ? {k:'tuple', items} : items[0];
    }
    if(atOP('[')){
      next();
      if(atOP(']')){ next(); return {k:'list', items:[]}; }
      const first = parseItem();
      if(atKW('for')){
        const clauses = parseCompClauses(parseOr);
        expectOP(']');
        return {k:'listcomp', expr:first, clauses};
      }
      const items=[first];
      while(atOP(',')){ next(); if(atOP(']')) break; items.push(parseItem()); }
      expectOP(']');
      return {k:'list', items};
    }
    if(atOP('{')){
      next();
      if(atOP('}')){ next(); return {k:'dict', pairs:[]}; }
      const firstKey = parseTernaryOr();
      if(atOP(':')){
        next(); const firstVal = parseTernaryOr();
        if(atKW('for')){
          const clauses = parseCompClauses(parseOr);
          expectOP('}');
          return {k:'dictcomp', key:firstKey, val:firstVal, clauses};
        }
        const pairs=[[firstKey,firstVal]];
        while(atOP(',')){ next(); if(atOP('}')) break; const k=parseTernaryOr(); expectOP(':'); const v=parseTernaryOr(); pairs.push([k,v]); }
        expectOP('}');
        return {k:'dict', pairs};
      } else {
        if(atKW('for')){
          const clauses = parseCompClauses(parseOr);
          expectOP('}');
          return {k:'setcomp', expr:firstKey, clauses};
        }
        const items=[firstKey];
        while(atOP(',')){ next(); if(atOP('}')) break; items.push(parseTernaryOr()); }
        expectOP('}');
        return {k:'set', items};
      }
    }
    if(atKW('lambda')) return parseLambda();
    throw pyErr('SyntaxError', 'unexpected token: '+JSON.stringify(t));
  }
  function parseItem(){ if(atOP('*')){ next(); return {k:'star', expr: parseOr()}; } return parseTernaryOr(); }
  function parseExprList(){
    const first = parseItem();
    if(!atOP(',')) { if(first.k==='star') return {k:'tuple', items:[first]}; return first; }
    const items=[first];
    while(atOP(',')){ next(); if(peek().type==='END') break; items.push(parseItem()); }
    return {k:'tuple', items};
  }
  return { parseExpr, parseExprList, done: () => peek().type==='END' };
}
function parseExprStr(str){
  const p = ExprParser(tokenize(str));
  const e = p.parseExprList();
  if(!p.done()) throw pyErr('SyntaxError','invalid syntax');
  return e;
}

/* ---------- f-string splitting ---------- */
function parseFString(raw){
  const parts = [];
  let buf=''; let i=0;
  while(i<raw.length){
    if(raw[i]==='{' && raw[i+1]==='{'){ buf+='{'; i+=2; continue; }
    if(raw[i]==='}' && raw[i+1]==='}'){ buf+='}'; i+=2; continue; }
    if(raw[i]==='{'){
      if(buf){ parts.push({lit:buf}); buf=''; }
      let depth=1; let j=i+1; let exprStr='';
      while(j<raw.length && depth>0){
        if(raw[j]==='{') depth++;
        else if(raw[j]==='}'){ depth--; if(depth===0) break; }
        exprStr += raw[j]; j++;
      }
      // strip format-spec after top-level ':' or conversion after '!'
      let spec = null;
      let bracketDepth=0, cut=-1;
      for(let k=0;k<exprStr.length;k++){
        const ch=exprStr[k];
        if('([{'.includes(ch)) bracketDepth++;
        else if(')]}'.includes(ch)) bracketDepth--;
        else if(ch===':' && bracketDepth===0){ cut=k; break; }
      }
      if(cut>=0){ spec = exprStr.slice(cut+1); exprStr = exprStr.slice(0,cut); }
      let conv = null;
      { const cm = /^([\s\S]*?)!([rsa])\s*$/.exec(exprStr); if(cm){ exprStr = cm[1]; conv = cm[2]; } }
      let dbg = null;
      { const dm = /^([\s\S]*?)=\s*$/.exec(exprStr); if(dm && !/[=!<>]=\s*$/.test(exprStr)){ dbg = exprStr; exprStr = dm[1]; } }
      parts.push({expr: parseExprStr(exprStr), spec, conv, dbg});
      i = j+1;
      continue;
    }
    buf += raw[i]; i++;
  }
  if(buf) parts.push({lit:buf});
  return parts;
}

/* ---------- Statement / Block parser (indentation based) ---------- */
function stripComment(line){
  let inStr=false, q=null, out='';
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(inStr){ out+=c; if(c===q && line[i-1]!=='\\') inStr=false; continue; }
    if(c==='"'||c==="'"){ inStr=true; q=c; out+=c; continue; }
    if(c==='#') break;
    out+=c;
  }
  return out;
}
function indentOf(line){
  let n=0;
  for(const c of line){ if(c===' ') n++; else if(c==='\t') n+=4; else break; }
  return n;
}
function parseProgram(src){
  const lines = lineSplit(src);
  let pos = 0;
  function parseBlock(minIndent){
    const stmts = [];
    while(pos < lines.length && lines[pos].indent >= minIndent){
      const line = lines[pos];
      if(line.indent > minIndent){ break; } // shouldn't happen if caller sets correct minIndent
      stmts.push(parseStatement());
    }
    return stmts;
  }
  function currentIndent(){ return lines[pos] ? lines[pos].indent : -1; }
  function consumeBlockAt(parentIndent){
    // consumes an indented block that is deeper than parentIndent
    if(pos>=lines.length || lines[pos].indent <= parentIndent) return [];
    const blockIndent = lines[pos].indent;
    const stmts=[];
    while(pos<lines.length && lines[pos].indent === blockIndent){
      stmts.push(parseStatement());
    }
    return stmts;
  }
  function parseStatement(){
    const {text, indent} = lines[pos];
    let body = text;
    if(body.startsWith('@')){
      const decoText = body.slice(1).trim(); pos++;
      if(pos>=lines.length) throw pyErr('SyntaxError','invalid syntax: decorator must be followed by a function or class definition');
      const stmt = parseStatement();
      if(stmt.k!=='def' && stmt.k!=='class') throw pyErr('SyntaxError','invalid syntax: decorators can only be applied to a function or class');
      stmt.decorators = [decoText, ...(stmt.decorators||[])];   // outermost first; applied bottom-up
      return stmt;
    }
    const endsColon = body.endsWith(':');
    const head = endsColon ? body.slice(0,-1).trim() : body;

    const kw = head.split(/\s+/)[0];

    if(kw==='if' || kw==='elif'){
      const cond = parseExprStr(head.slice(kw.length).trim());
      pos++;
      const thenBody = consumeBlockAt(indent);
      let elseBody = [];
      if(pos<lines.length && lines[pos].indent===indent){
        const nextHead = lines[pos].text;
        if(nextHead.startsWith('elif')){ elseBody = [parseStatement()]; }
        else if(nextHead.startsWith('else')){ pos++; elseBody = consumeBlockAt(indent); }
      }
      return {k:'if', cond, thenBody, elseBody};
    }
    if(kw==='for'){
      const rest = head.slice(3).trim();
      const inIdx = rest.indexOf(' in ');
      const varPart = rest.slice(0,inIdx).trim();
      const iterPart = rest.slice(inIdx+4).trim();
      const vars = varPart.split(',').map(s=>s.trim());
      const iter = parseExprStr(iterPart);
      pos++;
      const body = consumeBlockAt(indent);
      let elseBody = null;
      if(pos<lines.length && lines[pos].indent===indent && /^else\s*:$/.test(lines[pos].text)){ pos++; elseBody = consumeBlockAt(indent); }
      return {k:'for', vars, iter, body, elseBody};
    }
    if(kw==='while'){
      const cond = parseExprStr(head.slice(5).trim());
      pos++;
      const body = consumeBlockAt(indent);
      let elseBody = null;
      if(pos<lines.length && lines[pos].indent===indent && /^else\s*:$/.test(lines[pos].text)){ pos++; elseBody = consumeBlockAt(indent); }
      return {k:'while', cond, body, elseBody};
    }
    if(kw==='def' || kw==='async'){
      const isAsync = kw==='async';
      const defHead = isAsync ? head.replace(/^async\s+/, '') : head;
      const arrowIdx = topLevelArrow(defHead);
      const noReturnType = arrowIdx>=0 ? defHead.slice(0, arrowIdx).trim() : defHead;
      const m = noReturnType.match(/^def\s+(\w+)\s*\((.*)\)$/s);
      const name = m[1];
      const paramsStr = m[2];
      const params = parseParamList(paramsStr);
      pos++;
      const body = consumeBlockAt(indent);
      return {k:'def', name, params, body, decorators:[], isAsync};
    }
    if(kw==='class'){
      const m = head.match(/^class\s+(\w+)(\s*\((.*)\))?$/s);
      const name = m[1];
      const bases = m[3] ? m[3].split(',').map(s=>s.trim()).filter(Boolean) : [];
      pos++;
      const body = consumeBlockAt(indent);
      return {k:'class', name, bases, body};
    }
    if(kw==='return'){
      const rest = head.slice(6).trim();
      pos++;
      return {k:'return', expr: rest ? parseExprStr(rest) : null};
    }
    if(kw==='yield'){
      const rest = head.slice(5).trim();
      pos++;
      return {k:'yield', expr: rest ? parseExprStr(rest) : null};
    }
    if(/^del[\s(]/.test(head)){
      const rest = head.slice(3).trim();
      if(!rest) throw pyErr('SyntaxError','invalid syntax');
      pos++;
      const tgt = parseExprStr(rest);
      return {k:'del', targets: tgt.k==='tuple' ? tgt.items : [tgt]};
    }
    if(head==='break'){ pos++; return {k:'break'}; }
    if(head==='continue'){ pos++; return {k:'continue'}; }
    if(head==='pass'){ pos++; return {k:'pass'}; }
    if(kw==='import'){
      const rest = head.slice(6).trim();
      const mods = rest.split(',').map(s=>s.trim());
      pos++;
      return {k:'import', mods};
    }
    if(kw==='from'){
      const m = head.match(/^from\s+([\w.]+)\s+import\s+(.+)$/s);
      if(!m) throw pyErr('SyntaxError','invalid syntax');
      pos++;
      let list = m[2].trim();
      if(list.startsWith('(') && list.endsWith(')')) list = list.slice(1,-1);
      const names = list.split(',').map(s=>s.trim()).filter(Boolean).map(s=>{
        if(s==='*') return {name:'*', alias:null};
        const am = /^(\w+)(?:\s+as\s+(\w+))?$/.exec(s);
        if(!am) throw pyErr('SyntaxError','invalid syntax');
        return {name:am[1], alias:am[2]||null};
      });
      return {k:'fromimport', mod:m[1], names};
    }
    if(kw==='with'){
      const rest = head.slice(4).trim();
      const items = splitTopLevel(rest, ',').map(part => {
        const asIdx = part.indexOf(' as ');
        if(asIdx>=0) return { expr: parseExprStr(part.slice(0,asIdx).trim()), asName: part.slice(asIdx+4).trim() };
        return { expr: parseExprStr(part.trim()), asName: null };
      });
      pos++;
      const body = consumeBlockAt(indent);
      return {k:'with', items, body};
    }
    if(kw==='try'){
      pos++;
      const tryBody = consumeBlockAt(indent);
      const clauses=[];
      let finallyBody=[];
      while(pos<lines.length && lines[pos].indent===indent && lines[pos].text.startsWith('except')){
        const eh = lines[pos].text.replace(/:$/,'');
        let excName=null, asName=null;
        const rest = eh.slice(6).trim();
        if(rest){
          const asM = rest.match(/^(.+?)\s+as\s+(\w+)$/);
          if(asM){ excName=asM[1]; asName=asM[2]; } else { excName=rest; }
        }
        pos++;
        const body = consumeBlockAt(indent);
        clauses.push({excName, asName, body});
      }
      if(pos<lines.length && lines[pos].indent===indent && lines[pos].text.startsWith('finally')){
        pos++;
        finallyBody = consumeBlockAt(indent);
      }
      return {k:'try', tryBody, clauses, finallyBody};
    }
    if(kw==='raise'){
      const rest = head.slice(5).trim();
      pos++;
      return {k:'raise', expr: rest ? parseExprStr(rest.replace(/\s+from\s+[\s\S]+$/,'')) : null};
    }
    if(kw==='assert'){
      const rest = head.slice(6).trim();
      const commaIdx = topLevelComma(rest);
      pos++;
      if(commaIdx>=0){
        return {k:'assert', cond: parseExprStr(rest.slice(0,commaIdx)), msg: parseExprStr(rest.slice(commaIdx+1))};
      }
      return {k:'assert', cond: parseExprStr(rest), msg:null};
    }
    if(kw==='global' || kw==='nonlocal'){
      pos++;
      const names = head.slice(kw.length).split(',').map(x=>x.trim()).filter(x=>/^[A-Za-z_]\w*$/.test(x));
      return {k:'scopedecl', nl: kw==='nonlocal', names};
    }
    // assignment or expr-statement
    pos++;
    return parseSimple(head);
  }
  function topLevelComma(s){
    let depth=0;
    for(let i=0;i<s.length;i++){ const c=s[i]; if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--; else if(c===',' && depth===0) return i; }
    return -1;
  }
  function topLevelArrow(s){
    let depth=0;
    for(let i=0;i<s.length-1;i++){ const c=s[i]; if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--; else if(c==='-' && s[i+1]==='>' && depth===0) return i; }
    return -1;
  }
  function stripParamType(t){
    // يزيل تلميح النوع بعد : (بأمان خارج الأقواس المتداخلة) ويحافظ على القيمة الافتراضية بعد =
    let depth=0, colonIdx=-1;
    for(let i=0;i<t.length;i++){ const c=t[i]; if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--; else if(c===':' && depth===0){ colonIdx=i; break; } }
    if(colonIdx===-1) return t;
    const eqIdx = t.indexOf('=', colonIdx);
    if(eqIdx===-1) return t.slice(0,colonIdx).trim();
    return t.slice(0,colonIdx).trim() + ' ' + t.slice(eqIdx);
  }
  function parseParamList(s){
    const params=[]; if(!s.trim()) return params;
    const parts = splitTopLevel(s, ',');
    for(const p of parts){
      let t = p.trim(); if(!t) continue;
      if(t.startsWith('**')){ params.push({name:t.slice(2), kind:'kwargs'}); continue; }
      if(t.startsWith('*')){ params.push({name:t.slice(1), kind:'args'}); continue; }
      t = stripParamType(t);
      const eq = t.indexOf('=');
      if(eq>=0){ params.push({name:t.slice(0,eq).trim(), kind:'normal', def: parseExprStr(t.slice(eq+1))}); }
      else params.push({name:t, kind:'normal', def:null});
    }
    return params;
  }
  function splitTopLevel(s, sep){
    const out=[]; let depth=0; let cur='';
    for(const c of s){
      if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--;
      if(c===sep && depth===0){ out.push(cur); cur=''; } else cur+=c;
    }
    if(cur.trim()!=='' || out.length>0) out.push(cur);
    return out;
  }
  function parseSimple(head){
    const augOps = ['<<=','>>=','**=','//=','+=','-=','*=','/=','%=','|=','&=','^='];
    let depth=0, q=null; const eqs=[]; let last=0;
    for(let i=0;i<head.length;i++){
      const c = head[i];
      if(q){ if(c==='\\'){ i++; continue; } if(c===q) q=null; continue; }
      if(c==='"'||c==="'"){ q=c; continue; }
      if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth--;
      if(depth!==0) continue;
      if(!eqs.length){
        for(const op of augOps){
          if(head.startsWith(op,i)){
            const target = head.slice(0,i).trim(); const rhs = head.slice(i+op.length).trim();
            if(!target||!rhs) throw pyErr('SyntaxError','invalid syntax');
            return {k:'augassign', op:op.slice(0,-1), target: parseExprStr(target), rhs: parseExprStr(rhs)};
          }
        }
      }
      if(c==='=' && head[i+1]!=='=' && !'=!<>'.includes(head[i-1]||' ')){
        const seg = head.slice(last,i);
        if(/\blambda\b/.test(seg) && !seg.includes(':')) continue;
        eqs.push(i); last = i+1;
      }
    }
    if(eqs.length){
      const parts=[]; let st=0; for(const i of eqs){ parts.push(head.slice(st,i).trim()); st=i+1; } parts.push(head.slice(st).trim());
      if(parts.some(x=>!x)) throw pyErr('SyntaxError','invalid syntax');
      const targets = parts.slice(0,-1).map(t=>{ const am=/^(\w+)\s*:\s*[^=]+$/.exec(t); return parseExprStr(am?am[1]:t); });
      return {k:'assign', targets, rhs: parseExprStr(parts[parts.length-1]), annotated: parts.length===2 && /^\w+\s*:\s*[^=]+$/.test(parts[0])};
    }
    // تعليق نوع بدون قيمة (حقل dataclass): name: Type
    {
      let depth2=0;
      for(let i=0;i<head.length;i++){
        const c = head[i];
        if('([{'.includes(c)) depth2++; else if(')]}'.includes(c)) depth2--;
        else if(c===':' && depth2===0){
          const namePart = head.slice(0,i).trim();
          if(/^\w+$/.test(namePart)) return {k:'annotation', name: namePart};
          break;
        }
      }
    }
    return {k:'exprstmt', expr: parseExprStr(head)};
  }
  const body = parseBlock(0);
  return body;
}

/* ---------- Evaluator ---------- */
class Env{
  constructor(parent){ this.vars=new Map(); this.parent=parent; }
  get(name){
    let e=this;
    while(e){ if(e.vars.has(name)) return e.vars.get(name); e=e.parent; }
    throw pyErr('NameError', "name '"+name+"' is not defined");
  }
  set(name,val){
    if(this.gl && this.gl.has(name)){ let r=this; while(r.parent) r=r.parent; r.vars.set(name,val); return; }
    if(this.nl && this.nl.has(name)){ let e=this.parent; while(e){ if(e.vars.has(name)){ e.vars.set(name,val); return; } e=e.parent; } }
    this.vars.set(name,val);
  }
  declGlobal(names){ if(!this.gl) this.gl=new Set(); names.forEach(n=>this.gl.add(n)); }
  declNonlocal(names){ if(!this.nl) this.nl=new Set(); names.forEach(n=>this.nl.add(n)); }
  del(name){
    let e = this;
    if(this.gl && this.gl.has(name)){ while(e.parent) e = e.parent; }
    if(!e.vars.has(name)) throw pyErr('NameError', "name '"+name+"' is not defined");
    e.vars.delete(name);
  }
  has(name){ let e=this; while(e){ if(e.vars.has(name)) return true; e=e.parent; } return false; }
}

function iterate(v){
  if(v.t==='range'){
    const len = v.step>0 ? Math.max(0, Math.ceil((v.stop-v.start)/v.step)) : Math.max(0, Math.ceil((v.start-v.stop)/(-v.step)));
    if(len > 2000000) throw pyErr('MemoryError', 'range too large to simulate in the browser (max 2,000,000 elements) — try a smaller range');
    const out=[]; if(v.step>0){ for(let i=v.start;i<v.stop;i+=v.step) out.push(PyInt(i)); }
    else { for(let i=v.start;i>v.stop;i+=v.step) out.push(PyInt(i)); }
    return out;
  }
  if(v.t==='list'||v.t==='tuple'||v.t==='set') return v.v;
  if(v.t==='str') return [...v.v].map(ch=>PyStr(ch));
  if(v.t==='dict') return v.v.map(([k])=>k);
  if(v.t==='bytes') return [...v.v].map(c=>PyInt(c.charCodeAt(0)));
  if(v.t==='iterator'){ const r=v.items.slice(v.pos); v.pos=v.items.length; return r; }
  if(v.t==='instance' && v.file) return fileIter(v);
  throw pyErr('TypeError', "'"+typeName(v)+"' object is not iterable");
}

const __genStack = [];
function bodyHasYield(stmts){
  for(const s of stmts){
    if(s.k==='yield') return true;
    if(s.body && bodyHasYield(s.body)) return true;
    if(s.thenBody && bodyHasYield(s.thenBody)) return true;
    if(s.elseBody && bodyHasYield(s.elseBody)) return true;
    if(s.tryBody && bodyHasYield(s.tryBody)) return true;
    if(s.clauses && s.clauses.some(c => bodyHasYield(c.body))) return true;
  }
  return false;
}
function callFunction(func, posArgs, kwargs, boundSelf){
  if(func.t==='boundmethod'){ return callFunction(func.func, [func.self, ...posArgs], kwargs); }
  if(func.jsImpl) return func.jsImpl(posArgs, kwargs);
  const env = new Env(func.closureEnv);
  if(func.owner){ env.vars.set('__class__', func.owner); if(posArgs.length) env.vars.set('__self__', posArgs[0]); }
  const fname = func.name || '<lambda>';
  const normals = func.params.filter(p=>p.kind==='normal');
  const argsP = func.params.find(p=>p.kind==='args'), kwP = func.params.find(p=>p.kind==='kwargs');
  if(posArgs.length > normals.length && !argsP)
    throw pyErr('TypeError', fname+'() takes '+normals.length+' positional argument'+(normals.length===1?'':'s')+' but '+posArgs.length+(posArgs.length===1?' was':' were')+' given');
  const bound = new Set(); const extra = {};
  normals.forEach((p,i)=>{ if(i<posArgs.length){ env.set(p.name, posArgs[i]); bound.add(p.name); } });
  for(const [k,v] of Object.entries(kwargs||{})){
    const np = normals.find(p=>p.name===k);
    if(np){ if(bound.has(k)) throw pyErr('TypeError', fname+"() got multiple values for argument '"+k+"'"); env.set(k, v); bound.add(k); }
    else if(kwP) extra[k]=v;
    else throw pyErr('TypeError', fname+"() got an unexpected keyword argument '"+k+"'");
  }
  const missing = [];
  for(const p of normals){
    if(bound.has(p.name)) continue;
    if(p.def!==null){ if(p._defVal===undefined) p._defVal = evalExpr(p.def, func.closureEnv); env.set(p.name, p._defVal); }
    else missing.push(p.name);
  }
  if(missing.length) throw pyErr('TypeError', fname+'() missing '+missing.length+' required positional argument'+(missing.length===1?'':'s')+': '+missing.map(n=>"'"+n+"'").join(missing.length===2?' and ':', '));
  if(argsP) env.set(argsP.name, PyTuple(posArgs.slice(normals.length)));
  if(kwP) env.set(kwP.name, PyDict(Object.entries(extra).map(([k,v])=>[PyStr(k),v])));
  if(func.isGenerator === undefined) func.isGenerator = bodyHasYield(func.body);
  if(func.isGenerator){
    const acc = [];
    __genStack.push(acc);
    try{ execBlock(func.body, env); }
    catch(e){ if(!(e instanceof ReturnSig)) { __genStack.pop(); throw e; } }
    __genStack.pop();
    return {t:'iterator', items:acc, pos:0, gen:true};
  }
  try{ execBlock(func.body, env); }
  catch(e){ if(e instanceof ReturnSig) return e.value; throw e; }
  return PyNone;
}

function findMethodInMRO(cls, name){
  // بحث خطي بعمق أول عبر الكلاس الأساسي الأول ثم الكلاسات الإضافية (تبسيط لخوارزمية MRO)
  const seen = new Set();
  const stack = [cls];
  while(stack.length){
    const c = stack.shift();
    if(!c || seen.has(c)) continue;
    seen.add(c);
    if(c.methods.has(name)) return c.methods.get(name);
    if(c.base) stack.push(c.base);
    if(c.extraBases) stack.push(...c.extraBases);
  }
  return null;
}
/* ---------- decorators (stackable; applied bottom-up) ---------- */
const NATIVE_DECORATORS = new Set(['staticmethod','classmethod','property','abstractmethod','dataclass']);
function decoBaseName(text){ return text.replace(/\(.*$/s, '').trim().split('.').pop(); }
function hasDecorator(stmt, name){ return (stmt.decorators||[]).some(d => decoBaseName(d)===name); }
function applyDecorators(stmt, value, env){
  const ds = stmt.decorators || [];
  for(let i = ds.length-1; i >= 0; i--){
    if(NATIVE_DECORATORS.has(decoBaseName(ds[i]))) continue;
    let deco;
    try{ deco = /^[A-Za-z_][\w.]*$/.test(ds[i]) ? resolveName(ds[i], env) : evalExpr(parseExprStr(ds[i]), env); }
    catch(e){ if(e instanceof PyException && (e.excType==='NameError' || e.excType==='AttributeError')) continue; throw e; }  // unknown decorator: ignored
    if(deco && (deco.t==='func' || deco.t==='builtin' || deco.t==='class' || deco.t==='boundmethod' || (deco.t==='instance' && deco.__callable)))
      value = applyCallable(deco, [value], {});
  }
  return value;
}

/* ---------- private name-mangling: __attr inside class C  ->  _C__attr ---------- */
function mangleMember(clsName, name){
  if(name.length>2 && name.startsWith('__') && !name.endsWith('__')) return '_' + String(clsName).replace(/^_+/, '') + name;
  return name;
}
function mangleIn(name, env){
  if(name.length>2 && name.startsWith('__') && !name.endsWith('__') && env.has('__class__')) return mangleMember(env.get('__class__').name, name);
  return name;
}
function getAttr(obj, name){
  if(obj.t==='super'){ const m = obj.cls ? findMethodInMRO(obj.cls, name) : null; if(m) return PyBoundMethod(obj.inst, m); if(name==='__init__') return jsFn(()=>PyNone); throw pyErr('AttributeError',"'super' object has no attribute '"+name+"'"); }
  if(obj.t==='instance' && obj.file){ const fm = fileMethod(obj, name); if(fm) return fm; }
  if(obj.t==='instance'){
    if(obj.attrs.has(name)) return obj.attrs.get(name);
    const m = findMethodInMRO(obj.cls, name);
    if(m) return PyBoundMethod(obj, m);
    throw pyErr('AttributeError', "'"+obj.cls.name+"' object has no attribute '"+name+"'");
  }
  if(obj.t==='type' && name==='__name__') return PyStr(String(obj.name).split('.').pop());
  if(obj.t==='class'){
    if(name==='__name__') return PyStr(obj.name);
    if(obj.staticMethods.has(name)) return obj.staticMethods.get(name);
    if(obj.methods.has(name)) return obj.methods.get(name);
    if(obj.members && obj.members.has(name)) return obj.members.get(name);
    throw pyErr('AttributeError', 'no attribute '+name);
  }
  if(obj.t==='module'){
    if(obj.attrs.has(name)){ const _v = obj.attrs.get(name); if(_v !== undefined) return _v; if(Object.prototype.hasOwnProperty.call(obj.attrs,name)) return obj.attrs[name]; return _v; }
  }
  return builtinMethod(obj, name);
}

function resolveName(name, env){
  if(name.includes('.')){
    const parts = name.split('.');
    let val = resolveName(parts[0], env);
    for(let i=1;i<parts.length;i++) val = getAttr(val, parts[i]);
    return val;
  }
  if(env.has(name)) return env.get(name);
  if(name==='super' && env.has('__class__')) return jsFn(()=>({t:'super', cls: env.get('__class__').base, inst: env.get('__self__')}));
  if(Object.prototype.hasOwnProperty.call(BUILTINS,name)) return BUILTINS[name];
  throw pyErr('NameError', "name '"+name+"' is not defined");
}

function evalItems(items, env){ const out=[]; for(const it of items){ if(it.k==='star') out.push(...iterate(evalExpr(it.expr, env))); else out.push(evalExpr(it, env)); } return out; }
function evalComp(node, env, emit){
  let n = 0;
  const go = (i, e) => {
    if(i === node.clauses.length){ emit(e); return; }
    const c = node.clauses[i];
    for(const item of iterate(evalExpr(c.iter, e))){
      if(++n > 2000000) throw pyErr('RuntimeError','comprehension too large to simulate in the browser');
      const local = new Env(e);
      if(c.vars.length === 1) local.set(c.vars[0], item);
      else { const vals = (item.t==='tuple'||item.t==='list') ? item.v : iterate(item); c.vars.forEach((v,k)=>local.set(v, vals[k])); }
      if(c.conds.every(cd => pyTruthy(evalExpr(cd, local)))) go(i+1, local);
    }
  };
  go(0, env);
}
function evalExpr(node, env){
  switch(node.k){
    case 'num': return node.isFloat ? PyFloat(node.value) : PyInt(node.value);
    case 'str': {
      if(!node.isF) return PyStr(node.value);
      const parts = parseFString(node.value);
      let out='';
      for(const p of parts){
        if(p.lit!==undefined) out+=p.lit;
        else {
          let v = evalExpr(p.expr, env);
          if(p.dbg!==null && p.dbg!==undefined){ out += p.dbg; if(p.conv===null && p.spec===null) v = PyStr(pyRepr(v)); }
          if(p.conv==='r'||p.conv==='a') v = PyStr(pyRepr(v)); else if(p.conv==='s') v = PyStr(pyStr(v));
          let spec = p.spec;
          if(spec && spec.includes('{')){ spec = parseFString(spec).map(q => q.lit!==undefined ? q.lit : formatSpec(evalExpr(q.expr, env), q.spec)).join(''); }
          out += (spec!==null && spec!==undefined) ? formatSpec(v, spec) : pyStr(v);
        }
      }
      return PyStr(out);
    }
    case 'bool': return PyBool(node.value);
    case 'bytes': return PyBytes(node.value);
    case 'none': return PyNone;
    case 'name': return resolveName(node.name, env);
    case 'tuple': return PyTuple(evalItems(node.items,env));
    case 'list': return PyList(evalItems(node.items,env));
    case 'set': return PySet(evalItems(node.items,env));
    case 'dict': return PyDict(node.pairs.map(([k,v])=>[evalExpr(k,env), evalExpr(v,env)]));
    case 'listcomp': { const out=[]; evalComp(node, env, e=>out.push(evalExpr(node.expr, e))); return PyList(out); }
    case 'dictcomp': { const pairs=[]; evalComp(node, env, e=>pairs.push([evalExpr(node.key, e), evalExpr(node.val, e)])); return PyDict(pairs); }
    case 'setcomp': { const out=[]; evalComp(node, env, e=>out.push(evalExpr(node.expr, e))); return PySet(out); }
    case 'lambda': {
      const params = node.params.map(p=>({name:p.name, kind:'normal', def:p.def}));
      return PyFunc({name:null, params, body:[{k:'return', expr: node.body}], closureEnv: env});
    }
    case 'ifexp': return pyTruthy(evalExpr(node.cond,env)) ? evalExpr(node.then,env) : evalExpr(node.else,env);
    case 'or': { const l=evalExpr(node.left,env); return pyTruthy(l) ? l : evalExpr(node.right,env); }
    case 'and': { const l=evalExpr(node.left,env); return !pyTruthy(l) ? l : evalExpr(node.right,env); }
    case 'not': return PyBool(!pyTruthy(evalExpr(node.expr,env)));
    case 'neg': { const v=evalExpr(node.expr,env); return v.t==='float'?PyFloat(-v.v):PyInt(-numOf(v)); }
    case 'in': {
      const left = evalExpr(node.left, env); const right = evalExpr(node.right, env);
      let res;
      if(right.t==='str') res = right.v.includes(pyStr(left));
      else if(right.t==='dict') res = right.v.some(([k])=>pyEquals(k,left));
      else res = iterate(right).some(x=>pyEquals(x,left));
      return PyBool(node.neg ? !res : res);
    }
    case 'is': { const r = pyIs(evalExpr(node.left,env), evalExpr(node.right,env)); return PyBool(node.neg ? !r : r); }
    case 'chaincmp': {
      const vals = node.operands.map(o => evalExpr(o, env));
      for(let i=0;i<node.ops.length;i++){
        const a=vals[i], b=vals[i+1], c=node.ops[i];
        let res;
        if(c.kind==='in'){
          if(b.t==='str') res = b.v.includes(pyStr(a));
          else if(b.t==='dict') res = b.v.some(([k])=>pyEquals(k,a));
          else res = iterate(b).some(x=>pyEquals(x,a));
          if(c.neg) res = !res;
        } else if(c.kind==='is'){
          res = pyIs(a,b); if(c.neg) res = !res;
        } else {
          switch(c.op){
            case '==': res=pyEquals(a,b); break; case '!=': res=!pyEquals(a,b); break;
            case '<': res=pyCompare(a,b)<0; break; case '>': res=pyCompare(a,b)>0; break;
            case '<=': res=pyCompare(a,b)<=0; break; case '>=': res=pyCompare(a,b)>=0; break;
          }
        }
        if(!res) return PyBool(false);
      }
      return PyBool(true);
    }
    case 'cmp': {
      const l=evalExpr(node.left,env), r=evalExpr(node.right,env);
      switch(node.op){
        case '==': return PyBool(pyEquals(l,r));
        case '!=': return PyBool(!pyEquals(l,r));
        case '<': return PyBool(pyCompare(l,r)<0);
        case '>': return PyBool(pyCompare(l,r)>0);
        case '<=': return PyBool(pyCompare(l,r)<=0);
        case '>=': return PyBool(pyCompare(l,r)>=0);
      }
    }
    case 'binop': return evalBinop(node.op, evalExpr(node.left,env), evalExpr(node.right,env));
    case 'call': {
      const posArgs=[]; 
      const kwargs={}; for(const k in node.kwargs) kwargs[k]=evalExpr(node.kwargs[k], env);
      for(const a of node.args){
        const v = evalExpr(a.expr, env);
        if(a.spread==='kwargs'){ if(v.t==='dict'){ for(const [k,val] of v.v) kwargs[pyStr(k)]=val; } }
        else if(a.spread) posArgs.push(...(v.t==='tuple'||v.t==='list'?v.v:[v]));
        else posArgs.push(v);
      }
      if(node.callee.k==='attr'){
        const obj = evalExpr(node.callee.obj, env);
        const method = getAttr(obj, mangleIn(node.callee.name, env));
        if(method.t==='boundmethod') return callFunction(method, posArgs, kwargs);
        if(method.t==='func') return callFunction(method, posArgs, kwargs);
        if(method.t==='builtin') return method.jsImpl(posArgs, kwargs);
        throw pyErr('TypeError', typeName(obj)+'.'+node.callee.name+' is not callable');
      }
      const fn = evalExpr(node.callee, env);
      return applyCallable(fn, posArgs, kwargs);
    }
    case 'attr': {
      const obj = evalExpr(node.obj, env);
      return getAttr(obj, mangleIn(node.name, env));
    }
    case 'subscript': {
      const obj = evalExpr(node.obj, env);
      if(node.isSlice){
        if(!(obj.t==='str'||obj.t==='list'||obj.t==='tuple'||obj.t==='range'||obj.t==='bytes')) throw pyErr('TypeError',"'"+typeName(obj)+"' object is not subscriptable");
        const arr = obj.t==='str' ? [...obj.v] : obj.t==='bytes' ? [...obj.v] : obj.t==='range' ? iterate(obj) : obj.v;
        const ev = x => { if(!x) return null; const v = evalExpr(x, env); return v.t==='none' ? null : numOf(v); };
        const step = ev(node.step) ?? 1; if(step===0) throw pyErr('ValueError','slice step cannot be zero');
        const L = arr.length; let start = ev(node.start), stop = ev(node.stop);
        if(step>0){
          start = start===null ? 0 : (start<0 ? Math.max(0,start+L) : Math.min(start,L));
          stop = stop===null ? L : (stop<0 ? Math.max(0,stop+L) : Math.min(stop,L));
        } else {
          start = start===null ? L-1 : (start<0 ? Math.max(-1,start+L) : Math.min(start,L-1));
          stop = stop===null ? -1 : (stop<0 ? Math.max(-1,stop+L) : Math.min(stop,L-1));
        }
        const sliced = [];
        if(step>0){ for(let i=start;i<stop;i+=step) sliced.push(arr[i]); } else { for(let i=start;i>stop;i+=step) sliced.push(arr[i]); }
        if(obj.t==='str') return PyStr(sliced.join(''));
        if(obj.t==='bytes') return PyBytes(sliced.join(''));
        if(obj.t==='tuple') return PyTuple(sliced);
        return PyList(sliced);
      }
      const idxV = evalExpr(node.start, env);
      if(obj.t==='dict'){
        const found = obj.v.find(([k])=>pyEquals(k,idxV));
        if(!found){ if(obj.kind==='Counter') return PyInt(0); if(obj.kind==='defaultdict' && obj.factory){ const nv = applyCallable(obj.factory, [], {}); obj.v.push([idxV,nv]); return nv; } throw pyErr('KeyError', pyRepr(idxV)); }
        return found[1];
      }
      let idx = numOf(idxV);
      const arr = obj.t==='str' ? [...obj.v] : obj.t==='bytes' ? [...obj.v] : obj.t==='range' ? iterate(obj) : obj.v;
      if(idx<0) idx += arr.length;
      if(!(obj.t==='str'||obj.t==='list'||obj.t==='tuple'||obj.t==='bytes'||obj.t==='range')) throw pyErr('TypeError',"'"+typeName(obj)+"' object is not subscriptable");
      if(idx<0 || idx>=arr.length) throw pyErr('IndexError', (obj.t==='str'?'string':typeName(obj))+' index out of range');
      return obj.t==='str' ? PyStr(arr[idx]) : obj.t==='bytes' ? PyInt(arr[idx].charCodeAt(0)) : arr[idx];
    }
  }
  throw pyErr('SyntaxError', 'cannot eval node '+node.k);
}

function applyCallable(fn, posArgs, kwargs){
  if(fn.t==='func') return callFunction(fn, posArgs, kwargs);
  if(fn.t==='boundmethod') return callFunction(fn, posArgs, kwargs);
  if(fn.t==='builtin') return fn.jsImpl(posArgs, kwargs);
  if(fn.t==='instance' && fn.__callable) return fn.__callable(posArgs, kwargs);
  if(fn.t==='class'){
    { const ab=[]; const seen=new Set(); let c=fn;
      while(c){ for(const [n,m] of c.methods){ if(m && m.abstract && !seen.has(n)){ seen.add(n); const cur=findMethodInMRO(fn,n); if(cur && cur.abstract) ab.push(n); } } c=c.base; }
      if(ab.length) throw pyErr('TypeError', "Can't instantiate abstract class "+fn.name+" without an implementation for abstract method"+(ab.length>1?'s':'')+" '"+ab.join("', '")+"'"); }
    const inst = PyInstance(fn);
    let cls = fn;
    while(cls){ if(cls.methods.has('__init__')){ callFunction(cls.methods.get('__init__'), [inst,...posArgs], kwargs); break; } cls=cls.base; }
    return inst;
  }
  throw pyErr('TypeError', typeName(fn)+' object is not callable');
}

function _opTypeErr(op,l,r){ return pyErr('TypeError', "unsupported operand type(s) for "+op+": '"+typeName(l)+"' and '"+typeName(r)+"'"); }
function evalBinop(op, l, r){
  if(l.t==='instance'){ const mm = {'+':'__add__','-':'__sub__','*':'__mul__','/':'__truediv__','//':'__floordiv__','%':'__mod__','**':'__pow__'}[op]; if(mm){ const f = findMethodInMRO(l.cls, mm); if(f) return callFunction(f,[l,r],{}); } }
  if((op==='|'||op==='&'||op==='-'||op==='^') && l.t==='set' && r.t==='set'){
    const has=(arr,x)=>arr.some(y=>pyEquals(x,y)); const A=l.v, B=r.v;
    if(op==='|') return PySet([...A, ...B.filter(x=>!has(A,x))]);
    if(op==='&') return PySet(A.filter(x=>has(B,x)));
    if(op==='-') return PySet(A.filter(x=>!has(B,x)));
    return PySet([...A.filter(x=>!has(B,x)), ...B.filter(x=>!has(A,x))]);
  }
  if(op==='|' && l.t==='dict' && r.t==='dict'){ const out=l.v.map(([k,v])=>[k,v]); for(const [k,v] of r.v){ const f=out.find(([k2])=>pyEquals(k,k2)); if(f) f[1]=v; else out.push([k,v]); } return PyDict(out); }
  if((op==='|'||op==='&'||op==='<<'||op==='>>') ){
    if((l.t==='int'||l.t==='bool')&&(r.t==='int'||r.t==='bool')){ const a=numOf(l), b=numOf(r); return PyInt(op==='|'?(a|b):op==='&'?(a&b):op==='<<'?(a*Math.pow(2,b)):Math.floor(a/Math.pow(2,b))); }
    throw _opTypeErr(op,l,r);
  }
  if(op==='+'){
    if(l.t==='bytes'&&r.t==='bytes') return PyBytes(l.v+r.v);
    if(l.t==='str'&&r.t==='str') return PyStr(l.v+r.v);
    if((l.t==='list')&&(r.t==='list')) return PyList([...l.v,...r.v]);
    if((l.t==='tuple')&&(r.t==='tuple')) return PyTuple([...l.v,...r.v]);
    if(isNum(l)&&isNum(r)) return numResult(l,r, numOf(l)+numOf(r));
    if(l.t==='str') throw pyErr('TypeError','can only concatenate str (not "'+typeName(r)+'") to str');
    if(l.t==='list') throw pyErr('TypeError','can only concatenate list (not "'+typeName(r)+'") to list');
    throw _opTypeErr('+',l,r);
  }
  if(op==='-'){ if(!(isNum(l)&&isNum(r))) throw _opTypeErr('-',l,r); return numResult(l,r, numOf(l)-numOf(r)); }
  if(op==='*'){
    if(l.t==='str'&&isNum(r)){ const _n=Math.floor(Math.max(0,numOf(r))); if(l.v.length*_n>2000000) throw pyErr('MemoryError','string repetition too large to simulate in the browser (max 2,000,000 characters)'); return PyStr(l.v.repeat(_n)); }
    if(r.t==='str'&&isNum(l)){ const _n=Math.floor(Math.max(0,numOf(l))); if(r.v.length*_n>2000000) throw pyErr('MemoryError','string repetition too large to simulate in the browser (max 2,000,000 characters)'); return PyStr(r.v.repeat(_n)); }
    if(l.t==='list'&&isNum(r)) { const n=Math.max(0,numOf(r)); if(n*l.v.length>1000000) throw pyErr('MemoryError','list repetition too large to simulate in the browser'); let out=[]; for(let i=0;i<n;i++) out.push(...l.v); return PyList(out); }
    if(!(isNum(l)&&isNum(r))) throw _opTypeErr('*',l,r);
    return numResult(l,r, numOf(l)*numOf(r));
  }
  if(op==='/'){ if(!(isNum(l)&&isNum(r))) throw _opTypeErr('/',l,r); if(numOf(r)===0) throw pyErr('ZeroDivisionError','division by zero'); return PyFloat(numOf(l)/numOf(r)); }
  if(op==='//'){ if(!(isNum(l)&&isNum(r))) throw _opTypeErr('//',l,r); if(numOf(r)===0) throw pyErr('ZeroDivisionError',(l.t==='float'||r.t==='float')?'float floor division by zero':'integer division or modulo by zero'); const res=Math.floor(numOf(l)/numOf(r)); return numResult(l,r,res); }
  if(op==='%'){
    if(l.t==='str'){ return PyStr(pyPercent(l.v, r)); }
    if(!(isNum(l)&&isNum(r))) throw _opTypeErr('%',l,r);
    if(numOf(r)===0) throw pyErr('ZeroDivisionError',(l.t==='float'||r.t==='float')?'float modulo':'integer division or modulo by zero');
    const a=numOf(l), b=numOf(r); const res = ((a%b)+b)%b; return numResult(l,r,res);
  }
  if(op==='**'){ if(!(isNum(l)&&isNum(r))) throw _opTypeErr('**',l,r); const res=Math.pow(numOf(l),numOf(r)); return (l.t==='int'&&r.t==='int'&&numOf(r)>=0)?PyInt(res):PyFloat(res); }
  if(op==='^'){ if(!(l.t==='int'||l.t==='bool')||!(r.t==='int'||r.t==='bool')) throw _opTypeErr('^',l,r); return PyInt(numOf(l) ^ numOf(r)); }
  throw pyErr('SyntaxError', 'unknown op '+op);
}

function assignTo(target, value, env){
  if(target.k==='name'){ env.set(target.name, value); return; }
  if(target.k==='subscript'){
    const obj = evalExpr(target.obj, env);
    const idxV = evalExpr(target.start, env);
    if(obj.t==='dict'){
      const found = obj.v.find(([k])=>pyEquals(k,idxV));
      if(found) found[1]=value; else obj.v.push([idxV,value]);
      return;
    }
    let idx = numOf(idxV); if(idx<0) idx+=obj.v.length;
    obj.v[idx]=value; return;
  }
  if(target.k==='attr'){
    const obj = evalExpr(target.obj, env);
    if(obj.t==='instance') obj.attrs.set(mangleIn(target.name, env), value);
    return;
  }
  if(target.k==='tuple'){
    const vals = value.t==='tuple'||value.t==='list' ? value.v : iterate(value);
    const si = target.items.findIndex(it=>it.k==='star');
    if(si<0){
      if(vals.length > target.items.length) throw pyErr('ValueError','too many values to unpack (expected '+target.items.length+')');
      if(vals.length < target.items.length) throw pyErr('ValueError','not enough values to unpack (expected '+target.items.length+', got '+vals.length+')');
      target.items.forEach((it,i)=>assignTo(it, vals[i], env)); return;
    }
    const after = target.items.length - si - 1;
    if(vals.length < target.items.length-1) throw pyErr('ValueError','not enough values to unpack (expected at least '+(target.items.length-1)+', got '+vals.length+')');
    target.items.slice(0,si).forEach((it,i)=>assignTo(it, vals[i], env));
    assignTo(target.items[si].expr, PyList(vals.slice(si, vals.length-after)), env);
    target.items.slice(si+1).forEach((it,i)=>assignTo(it, vals[vals.length-after+i], env));
    return;
  }
  throw pyErr('SyntaxError', 'invalid assignment target');
}

function sliceIndices(node, env, L){
  const ev = x => { if(!x) return null; const v = evalExpr(x, env); return v.t==='none' ? null : numOf(v); };
  const step = ev(node.step) ?? 1; if(step===0) throw pyErr('ValueError','slice step cannot be zero');
  let start = ev(node.start), stop = ev(node.stop);
  if(step>0){
    start = start===null ? 0 : (start<0 ? Math.max(0,start+L) : Math.min(start,L));
    stop = stop===null ? L : (stop<0 ? Math.max(0,stop+L) : Math.min(stop,L));
  } else {
    start = start===null ? L-1 : (start<0 ? Math.max(-1,start+L) : Math.min(start,L-1));
    stop = stop===null ? -1 : (stop<0 ? Math.max(-1,stop+L) : Math.min(stop,L-1));
  }
  const out = [];
  if(step>0){ for(let i=start;i<stop;i+=step) out.push(i); } else { for(let i=start;i>stop;i+=step) out.push(i); }
  return out;
}
function delTarget(t, env){
  if(t.k==='name'){ env.del(t.name); return; }
  if(t.k==='tuple' || t.k==='list'){ t.items.forEach(x => delTarget(x, env)); return; }
  if(t.k==='attr'){
    const obj = evalExpr(t.obj, env), nm = mangleIn(t.name, env);
    if(obj.t!=='instance' || !obj.attrs.has(nm)) throw pyErr('AttributeError', "'"+typeName(obj)+"' object has no attribute '"+t.name+"'");
    obj.attrs.delete(nm); return;
  }
  if(t.k==='subscript'){
    const obj = evalExpr(t.obj, env);
    const noDel = () => pyErr('TypeError', "'"+typeName(obj)+"' object doesn't support item deletion");
    if(t.isSlice){
      if(obj.t!=='list') throw noDel();
      const drop = new Set(sliceIndices(t, env, obj.v.length));
      const keep = obj.v.filter((_, i) => !drop.has(i));
      obj.v.length = 0; for(const x of keep) obj.v.push(x);
      return;
    }
    const key = evalExpr(t.start, env);
    if(obj.t==='dict'){
      const i = obj.v.findIndex(([k]) => pyEquals(k, key));
      if(i<0) throw pyErr('KeyError', pyRepr(key));
      obj.v.splice(i, 1); return;
    }
    if(obj.t==='list'){
      let i = numOf(key); if(i<0) i += obj.v.length;
      if(i<0 || i>=obj.v.length) throw pyErr('IndexError', 'list assignment index out of range');
      obj.v.splice(i, 1); return;
    }
    throw noDel();
  }
  throw pyErr('SyntaxError', 'cannot delete expression');
}
function execBlock(stmts, env){
  for(const stmt of stmts) execStmt(stmt, env);
}
function execStmt(stmt, env){
  switch(stmt.k){
    case 'pass': return;
    case 'del': { for(const t of stmt.targets) delTarget(t, env); return; }
    case 'scopedecl': if(stmt.nl) env.declNonlocal(stmt.names); else env.declGlobal(stmt.names); return;
    case 'exprstmt': evalExpr(stmt.expr, env); return;
    case 'assign': {
      const val = evalExpr(stmt.rhs, env);
      if(stmt.targets.length===1) assignTo(stmt.targets[0], val, env);
      else stmt.targets.forEach(t=>assignTo(t,val,env));
      return;
    }
    case 'augassign': {
      const cur = evalExpr(stmt.target, env);
      const rhs = evalExpr(stmt.rhs, env);
      const val = evalBinop(stmt.op, cur, rhs);
      assignTo(stmt.target, val, env);
      return;
    }
    case 'if': {
      if(pyTruthy(evalExpr(stmt.cond, env))) execBlock(stmt.thenBody, env);
      else execBlock(stmt.elseBody, env);
      return;
    }
    case 'for': {
      const items = iterate(evalExpr(stmt.iter, env));
      let broke = false;
      for(const item of items){
        if(stmt.vars.length===1) env.set(stmt.vars[0], item);
        else { const vals = item.t==='tuple'||item.t==='list'?item.v:iterate(item); if(vals.length!==stmt.vars.length) throw pyErr('ValueError', vals.length>stmt.vars.length ? 'too many values to unpack (expected '+stmt.vars.length+')' : 'not enough values to unpack (expected '+stmt.vars.length+', got '+vals.length+')'); stmt.vars.forEach((v,i)=>env.set(v, vals[i])); }
        try{ execBlock(stmt.body, env); }
        catch(e){ if(e instanceof BreakSig){ broke = true; break; } if(e instanceof ContinueSig) continue; throw e; }
      }
      if(!broke && stmt.elseBody) execBlock(stmt.elseBody, env);
      return;
    }
    case 'while': {
      let guard=0, broke=false;
      while(pyTruthy(evalExpr(stmt.cond, env))){
        if(++guard>200000) throw pyErr('RuntimeError','possible infinite loop stopped');
        try{ execBlock(stmt.body, env); }
        catch(e){ if(e instanceof BreakSig){ broke=true; break; } if(e instanceof ContinueSig) continue; throw e; }
      }
      if(!broke && stmt.elseBody) execBlock(stmt.elseBody, env);
      return;
    }
    case 'def': {
      let fn = PyFunc({name:stmt.name, params:stmt.params, body:stmt.body, closureEnv:env});
      fn = applyDecorators(stmt, fn, env);
      env.set(stmt.name, fn);
      return;
    }
    case 'class': {
      const base = stmt.bases.length ? resolveName(stmt.bases[0], env) : null;
      const extraBases = stmt.bases.slice(1).map(n => resolveName(n, env));
      const cls = PyClass({name:stmt.name, methods:new Map(), staticMethods:new Map(), members:new Map(), base, extraBases});
      const isEnumClass = !!(base && base.isEnumBase);
      if(isEnumClass) cls.isEnumClass = true;
      const fields = [];   // dataclass field specs: {name, hasDef, def, factory}
      for(const s of stmt.body){
        if(s.k==='def'){
          const fn = PyFunc({name:s.name, params:s.params, body:s.body, closureEnv:env});
          fn.owner = cls;
          const isAbs = hasDecorator(s, 'abstractmethod');
          if(isAbs) fn.abstract = true;
          const decorated = applyDecorators(s, fn, env);
          if(isAbs && decorated && typeof decorated==='object') decorated.abstract = true;
          const mname = mangleMember(cls.name, s.name);
          if(hasDecorator(s, 'staticmethod')) cls.staticMethods.set(mname, decorated);
          else cls.methods.set(mname, decorated);
        } else if(s.k==='annotation'){
          fields.push({name:s.name, hasDef:false});
        } else if(s.k==='assign' && s.targets.length===1 && s.targets[0].k==='name'){
          const rawName = s.targets[0].name;
          const memberName = mangleMember(cls.name, rawName);
          const value = evalExpr(s.rhs, env);
          if(value.t==='fieldspec'){
            fields.push({name:rawName, hasDef:value.hasDef, def:value.def, factory:value.factory});
          } else {
            if(s.annotated) fields.push({name:rawName, hasDef:true, def:value});
            if(isEnumClass){
              const member = {t:'instance', cls, attrs:new Map([['name',PyStr(memberName)],['value',value]])};
              cls.members.set(memberName, member);
            } else {
              cls.members.set(memberName, value);
            }
          }
        }
      }
      if(hasDecorator(stmt, 'dataclass') && !cls.methods.has('__init__')){
        const baseSpecs = (base && base.fieldSpecs) || [];
        const specs = baseSpecs.map(b => fields.find(f => f.name===b.name) || b)
          .concat(fields.filter(f => !baseSpecs.some(b => b.name===f.name)));
        for(const f of specs){
          if(f.hasDef && !f.factory && f.def && (f.def.t==='list' || f.def.t==='dict' || f.def.t==='set'))
            throw pyErr('ValueError', 'mutable default '+pyStr(PyType(typeName(f.def)))+' for field '+f.name+' is not allowed: use default_factory');
        }
        cls.isDataclass = true;
        cls.fieldSpecs = specs;
        cls.fields = specs.map(f => f.name);
        cls.methods.set('__init__', { jsImpl: (args, kwargs) => {
          const [self, ...rest] = args; kwargs = kwargs || {};
          if(rest.length > specs.length) throw pyErr('TypeError', '__init__() takes '+(specs.length+1)+' positional arguments but '+(rest.length+1)+' were given');
          const missing = [];
          specs.forEach((f, i) => {
            const inKw = Object.prototype.hasOwnProperty.call(kwargs, f.name);
            if(i < rest.length){
              if(inKw) throw pyErr('TypeError', "__init__() got multiple values for argument '"+f.name+"'");
              self.attrs.set(f.name, rest[i]);
            }
            else if(inKw) self.attrs.set(f.name, kwargs[f.name]);
            else if(f.factory) self.attrs.set(f.name, applyCallable(f.factory, [], {}));
            else if(f.hasDef) self.attrs.set(f.name, f.def);
            else missing.push(f.name);
          });
          if(missing.length) throw pyErr('TypeError', '__init__() missing '+missing.length+' required positional argument'+(missing.length===1?'':'s')+': '+missing.map(n => "'"+n+"'").join(missing.length===2?' and ':', '));
          for(const k of Object.keys(kwargs)) if(!specs.some(f => f.name===k)) throw pyErr('TypeError', "__init__() got an unexpected keyword argument '"+k+"'");
          const post = findMethodInMRO(self.cls, '__post_init__');
          if(post) callFunction(post, [self], {});
          return PyNone;
        }});
      }
      env.set(stmt.name, applyDecorators(stmt, cls, env));
      return;
    }
    case 'annotation': return;
    case 'with': {
      const managers = [];
      for(const item of stmt.items){
        const obj = evalExpr(item.expr, env);
        let entered = obj;
        const enterMethod = obj.t==='instance' ? findMethodInMRO(obj.cls, '__enter__') : null;
        if(enterMethod){ entered = callFunction(enterMethod, [obj], {}); }
        if(item.asName) env.set(item.asName, entered);
        managers.push(obj);
      }
      try{
        execBlock(stmt.body, env);
      } finally {
        for(const obj of managers){
          const exitMethod = obj.t==='instance' ? findMethodInMRO(obj.cls, '__exit__') : null;
          if(exitMethod){ callFunction(exitMethod, [obj, PyNone, PyNone, PyNone], {}); }
        }
      }
      return;
    }
    case 'return': throw new ReturnSig(stmt.expr ? evalExpr(stmt.expr, env) : PyNone);
    case 'yield': {
      const val = stmt.expr ? evalExpr(stmt.expr, env) : PyNone;
      if(__genStack.length) __genStack[__genStack.length-1].push(val);
      return;
    }
    case 'break': throw new BreakSig();
    case 'continue': throw new ContinueSig();
    case 'import': {
      for(const m of stmt.mods){
        const im = /^([\w.]+)(?:\s+as\s+(\w+))?$/.exec(m);
        if(!im) throw pyErr('SyntaxError','invalid syntax');
        const r = importModulePath(im[1]);
        env.set(im[2] || im[1].split('.')[0], im[2] ? r.leaf : r.top);
      }
      return;
    }
    case 'fromimport': {
      const mod = importModulePath(stmt.mod).leaf;
      for(const it of stmt.names){
        if(it.name==='*'){ for(const [k,v] of mod.attrs){ if(!k.startsWith('_') && v!==undefined) env.set(k, v); } continue; }
        let val;
        if(mod.attrs.has(it.name) && mod.attrs.get(it.name)!==undefined) val = mod.attrs.get(it.name);
        else {
          val = tryStdModule(stmt.mod+'.'+it.name);
          if(!val) throw pyErr('ImportError', "cannot import name '"+it.name+"' from '"+stmt.mod+"'");
        }
        env.set(it.alias || it.name, val);
      }
      return;
    }
    case 'try': {
      try{ execBlock(stmt.tryBody, env); }
      catch(e){
        if(e instanceof ReturnSig || e instanceof BreakSig || e instanceof ContinueSig) { if(stmt.finallyBody.length) execBlock(stmt.finallyBody, env); throw e; }
        if(!(e instanceof PyException)) { if(stmt.finallyBody.length) execBlock(stmt.finallyBody, env); throw e; }
        let handled=false;
        for(const c of stmt.clauses){
          if(!c.excName || excMatches(e, c.excName)){
            const clauseEnv = env;
            if(c.asName) clauseEnv.set(c.asName, excInstanceFrom(e));
            __excStack.push(e);
            try{ execBlock(c.body, clauseEnv); } finally { __excStack.pop(); }
            handled=true; break;
          }
        }
        if(!handled){ if(stmt.finallyBody.length) execBlock(stmt.finallyBody, env); throw e; }
      }
      if(stmt.finallyBody.length) execBlock(stmt.finallyBody, env);
      return;
    }
    case 'raise': {
      if(!stmt.expr){ if(__excStack.length) throw __excStack[__excStack.length-1]; throw pyErr('RuntimeError','No active exception to reraise'); }
      let v = evalExpr(stmt.expr, env);
      if(v.t==='class') v = applyCallable(v, [], {});
      if(v.t==='instance') throw new PyException(v.cls.name, pyStr(v), v);
      if(v.t==='str') throw pyErr('Exception', v.v);
      throw pyErr('Exception', pyStr(v));
    }
    case 'assert': {
      if(!pyTruthy(evalExpr(stmt.cond, env))){
        const msg = stmt.msg ? pyStr(evalExpr(stmt.msg, env)) : '';
        throw pyErr('AssertionError', msg);
      }
      return;
    }
  }
  throw pyErr('SyntaxError', 'cannot exec stmt '+stmt.k);
}

/* ===================== Builtins, methods, stdlib stubs, sha256 ===================== */

/* ---------- pure-JS synchronous SHA-256 ---------- */
function sha256Hex(asciiStr){
  function rrot(x,n){ return (x>>>n)|(x<<(32-n)); }
  const bytes = [];
  if(asciiStr && asciiStr.raw!==undefined){ for(const ch of asciiStr.raw) bytes.push(ch.charCodeAt(0)&255); asciiStr=''; }
  for(let i=0;i<asciiStr.length;i++){
    const code = asciiStr.codePointAt(i);
    if(code>0xFFFF) i++; // skip surrogate pair second half
    if(code<0x80) bytes.push(code);
    else if(code<0x800){ bytes.push(0xC0|(code>>6), 0x80|(code&0x3F)); }
    else if(code<0x10000){ bytes.push(0xE0|(code>>12), 0x80|((code>>6)&0x3F), 0x80|(code&0x3F)); }
    else { bytes.push(0xF0|(code>>18), 0x80|((code>>12)&0x3F), 0x80|((code>>6)&0x3F), 0x80|(code&0x3F)); }
  }
  const k = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bitLen = bytes.length*8;
  bytes.push(0x80);
  while(bytes.length%64!==56) bytes.push(0);
  for(let i=7;i>=0;i--) bytes.push((bitLen / Math.pow(2,i*8)) & 0xFF);
  for(let chunk=0; chunk<bytes.length; chunk+=64){
    const w = new Array(64).fill(0);
    for(let i=0;i<16;i++){
      w[i] = (bytes[chunk+i*4]<<24)|(bytes[chunk+i*4+1]<<16)|(bytes[chunk+i*4+2]<<8)|(bytes[chunk+i*4+3]);
      w[i] = w[i]>>>0;
    }
    for(let i=16;i<64;i++){
      const s0 = rrot(w[i-15],7) ^ rrot(w[i-15],18) ^ (w[i-15]>>>3);
      const s1 = rrot(w[i-2],17) ^ rrot(w[i-2],19) ^ (w[i-2]>>>10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1)>>>0;
    }
    let [a,b,c,d,e,f,g,hh] = h;
    for(let i=0;i<64;i++){
      const S1 = rrot(e,6) ^ rrot(e,11) ^ rrot(e,25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + S1 + ch + k[i] + w[i])>>>0;
      const S0 = rrot(a,2) ^ rrot(a,13) ^ rrot(a,22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj)>>>0;
      hh=g; g=f; f=e; e=(d+temp1)>>>0; d=c; c=b; b=a; a=(temp1+temp2)>>>0;
    }
    h = [ (h[0]+a)>>>0,(h[1]+b)>>>0,(h[2]+c)>>>0,(h[3]+d)>>>0,(h[4]+e)>>>0,(h[5]+f)>>>0,(h[6]+g)>>>0,(h[7]+hh)>>>0 ];
  }
  return h.map(x=>x.toString(16).padStart(8,'0')).join('');
}

/* ---------- python regex pattern -> JS RegExp ---------- */
function pyRegexToJs(pattern, global, flags){
  const js = pattern.replace(/\(\?P<(\w+)>/g, '(?<$1>').replace(/\(\?P=(\w+)\)/g, '\\k<$1>');
  return new RegExp(js, (global?'g':'') + (flags||''));
}
function makeMatchObj(res){
  const ind = res.indices || null;
  return {t:'matchobj', matched:true, start:res.index, end:res.index+res[0].length, text:res[0],
    groups: Array.prototype.slice.call(res, 1),
    named: res.groups ? Object.assign({}, res.groups) : {},
    names: res.groups ? Object.keys(res.groups) : [],
    spans: ind ? Array.prototype.slice.call(ind, 1) : null,
    namedSpans: ind && ind.groups ? Object.assign({}, ind.groups) : {}};
}

/* ---------- builtin functions ---------- */
const jsFn = (impl) => ({t:'builtin', jsImpl: impl});

/* ---------- built-in exception classes ---------- */
const EXC_PARENT = {Exception:null, ArithmeticError:'Exception', ZeroDivisionError:'ArithmeticError', OverflowError:'ArithmeticError',
  LookupError:'Exception', IndexError:'LookupError', KeyError:'LookupError', ValueError:'Exception', UnicodeError:'ValueError', JSONDecodeError:'ValueError',
  TypeError:'Exception', NameError:'Exception', AttributeError:'Exception', RuntimeError:'Exception', NotImplementedError:'RuntimeError', RecursionError:'RuntimeError',
  AssertionError:'Exception', StopIteration:'Exception', OSError:'Exception', FileNotFoundError:'OSError', FileExistsError:'OSError', PermissionError:'OSError',
  ConnectionError:'OSError', TimeoutError:'OSError', IsADirectoryError:'OSError', UnsupportedOperation:'OSError', SyntaxError:'Exception', MemoryError:'Exception',
  ImportError:'Exception', ModuleNotFoundError:'ImportError', EOFError:'Exception', KeyboardInterrupt:'Exception', SystemExit:'Exception', TimeoutExpired:'Exception'};
const EXC_NAMES = Object.keys(EXC_PARENT);
const EXC_CLASSES = {};
for(const name of EXC_NAMES){
  const base = EXC_PARENT[name]===null ? null : EXC_CLASSES[EXC_PARENT[name]];
  const cls = { t:'class', name, methods:new Map(), staticMethods:new Map(), base };
  if(base===null){
    cls.methods.set('__init__', { jsImpl:(args)=>{
      const [self, ...rest] = args;
      self.attrs.set('args', PyTuple(rest));
      self.attrs.set('message', rest.length===1 ? rest[0] : (rest.length ? PyStr(pyStr(PyTuple(rest))) : PyStr('')));
      return PyNone;
    }});
    cls.methods.set('__str__', { jsImpl:(args)=>{
      const [self] = args;
      return self.attrs.has('message') ? PyStr(pyStr(self.attrs.get('message'))) : PyStr('');
    }});
  }
  EXC_CLASSES[name] = cls;
}
function excInstanceFrom(e){
  if(e.pyVal) return e.pyVal;
  const cls = EXC_CLASSES[e.excType] || EXC_CLASSES.Exception;
  const inst = PyInstance(cls); inst.attrs.set('message', PyStr(e.message)); inst.attrs.set('args', PyTuple(e.message===''?[]:[PyStr(e.message)])); return inst;
}
function excMatches(e, nameStr){
  const names = nameStr.replace(/^\(|\)$/g,'').split(',').map(x=>x.trim().split('.').pop()).filter(Boolean);
  const chain = []; let cls = e.pyVal ? e.pyVal.cls : EXC_CLASSES[e.excType];
  while(cls){ chain.push(cls.name); cls = cls.base; }
  if(!chain.length){ chain.push(e.excType); let t = e.excType; while(EXC_PARENT[t]){ t = EXC_PARENT[t]; chain.push(t); } }
  return names.some(n => n==='BaseException' || chain.includes(n));
}
const __excStack = [];

const BUILTINS = { ...EXC_CLASSES,
  print: jsFn((args, kwargs)=>{
    kwargs = kwargs || {};
    const sep = (kwargs.sep && kwargs.sep.t==='str') ? kwargs.sep.v : ' ';
    const end = (kwargs.end && kwargs.end.t==='str') ? kwargs.end.v : '\n';
    const text = args.map(a=>pyStr(a)).join(sep) + end;
    const _o = (globalThis.__PY_STDOUT__ || (globalThis.__PY_STDOUT__=[]));
    const buf = (globalThis.__PY_PARTIAL__ || '') + text;
    const parts = buf.split('\n'); globalThis.__PY_PARTIAL__ = parts.pop();
    for(const ln of parts){ if(_o.length >= 5000) throw pyErr('RuntimeError','output too long (limit 5000 lines)'); _o.push(ln); }
    return PyNone;
  }),
  len: jsFn((args)=>{
    const v=args[0];
    if(v.t==='str') return PyInt([...v.v].length);
    if(v.t==='list'||v.t==='tuple'||v.t==='set'||v.t==='dict') return PyInt(v.v.length);
    throw pyErr('TypeError', "object of type '"+typeName(v)+"' has no len()");
  }),
  range: jsFn((args)=>{
    const nums = args.map(a=>numOf(a));
    if(nums.length===1) return PyRange(0, nums[0], 1);
    if(nums.length===2) return PyRange(nums[0], nums[1], 1);
    return PyRange(nums[0], nums[1], nums[2]);
  }),
  int: jsFn((args)=>{
    if(args.length===0) return PyInt(0);
    const v=args[0];
    if(v.t==='str'){ const n=parseInt(v.v.trim(),10); if(Number.isNaN(n)) throw pyErr('ValueError',"invalid literal for int() with base 10: "+pyRepr(v)); return PyInt(n); }
    return PyInt(Math.trunc(numOf(v)));
  }),
  float: jsFn((args)=>{
    if(args.length===0) return PyFloat(0);
    const v=args[0];
    if(v.t==='str'){ const n=parseFloat(v.v.trim()); if(Number.isNaN(n)) throw pyErr('ValueError','could not convert string to float'); return PyFloat(n); }
    return PyFloat(numOf(v));
  }),
  str: jsFn((args)=> args.length===0 ? PyStr('') : PyStr(pyStr(args[0]))),
  bool: jsFn((args)=> args.length===0 ? PyBool(false) : PyBool(pyTruthy(args[0]))),
  type: jsFn((args)=>{ 
    const v=args[0];
    if(v.t==='instance') return PyType('__main__.'+v.cls.name);
    return PyType(typeName(v));
  }),
  abs: jsFn((args)=>{ const v=args[0]; return v.t==='float'?PyFloat(Math.abs(v.v)):PyInt(Math.abs(numOf(v))); }),
  min: jsFn((args)=>{ const items = args.length===1?iterate(args[0]):args; return items.reduce((a,b)=>pyCompare(a,b)<=0?a:b); }),
  max: jsFn((args)=>{ const items = args.length===1?iterate(args[0]):args; return items.reduce((a,b)=>pyCompare(a,b)>=0?a:b); }),
  sum: jsFn((args)=>{ const items = iterate(args[0]); let s=args[1]?numOf(args[1]):0; let isF=args[1]&&args[1].t==='float'; for(const it of items){ s+=numOf(it); if(it.t==='float') isF=true; } return isF?PyFloat(s):PyInt(s); }),
  sorted: jsFn((args, kwargs)=>{ const items=[...iterate(args[0])]; items.sort(pyCompare); if(kwargs.reverse && pyTruthy(kwargs.reverse)) items.reverse(); return PyList(items); }),
  list: jsFn((args)=> args.length===0 ? PyList([]) : PyList([...iterate(args[0])])),
  dict: jsFn((args)=> args.length===0 ? PyDict([]) : PyDict(args[0].v.slice())),
  set: jsFn((args)=> args.length===0 ? PySet([]) : PySet([...iterate(args[0])])),
  tuple: jsFn((args)=> args.length===0 ? PyTuple([]) : PyTuple([...iterate(args[0])])),
  enumerate: jsFn((args)=>{ const items=iterate(args[0]); const start=args[1]?numOf(args[1]):0; return PyList(items.map((it,i)=>PyTuple([PyInt(i+start), it]))); }),
  reversed: jsFn((args)=> PyList([...iterate(args[0])].reverse())),
  zip: jsFn((args)=>{ const lists=args.map(a=>iterate(a)); const n=Math.min(...lists.map(l=>l.length)); const out=[]; for(let i=0;i<n;i++) out.push(PyTuple(lists.map(l=>l[i]))); return PyList(out); }),
  input: jsFn((args)=>{
    let prompt = args[0] ? pyStr(args[0]) : '';
    if(globalThis.__PY_PARTIAL__){ prompt = globalThis.__PY_PARTIAL__ + prompt; globalThis.__PY_PARTIAL__ = ''; }
    let val = '';
    if(typeof globalThis.__PY_INPUT__ === 'function') val = globalThis.__PY_INPUT__(prompt) || '';
    return PyStr(val);
  }),
  repr: jsFn((args)=>PyStr(pyRepr(args[0]))),
  round: jsFn((args)=>{ const v=numOf(args[0]); const nd = args[1]?numOf(args[1]):0; const f=Math.pow(10,nd); const r=Math.round(v*f)/f; return nd>0?PyFloat(r):PyInt(r); }),
  ord: jsFn((args)=>PyInt(args[0].v.codePointAt(0))),
  chr: jsFn((args)=>PyStr(String.fromCodePoint(numOf(args[0])))),
  isinstance: jsFn((args)=>{
    if(args.length!==2) throw pyErr('TypeError','isinstance expected 2 arguments, got '+args.length);
    return PyBool(isInstanceOf(args[0], args[1]));
  }),
  filter: jsFn((args)=>{ const fn=args[0], items=iterate(args[1]); return PyList(items.filter(it => fn.t==='none'?pyTruthy(it):pyTruthy(applyCallable(fn,[it],{})))); }),
  map: jsFn((args)=>{ const fn=args[0], items=iterate(args[1]); return PyList(items.map(it => applyCallable(fn,[it],{}))); }),
  any: jsFn((args)=> PyBool(iterate(args[0]).some(x=>pyTruthy(x)))),
  all: jsFn((args)=> PyBool(iterate(args[0]).every(x=>pyTruthy(x)))),
};

/* ---------- isinstance support: class MRO + primitive types ---------- */
function builtinTypeKey(fn){ for(const k of Object.keys(BUILTINS)) if(BUILTINS[k]===fn) return k; return null; }
function classInMRO(startCls, target){
  const seen = new Set(), stack = [startCls];
  while(stack.length){
    const c = stack.shift();
    if(!c || seen.has(c)) continue;
    if(c===target) return true;
    seen.add(c);
    if(c.base) stack.push(c.base);
    if(c.extraBases) stack.push(...c.extraBases);
  }
  return false;
}
function primitiveIsInstance(obj, name){
  switch(name){
    case 'int': return obj.t==='int' || obj.t==='bool';
    case 'float': case 'str': case 'bool': case 'list': case 'dict': case 'tuple': case 'set': case 'bytes': case 'range':
      return obj.t===name;
    case 'frozenset': return obj.t==='set';
    case 'object': return true;
    case 'type': return obj.t==='class' || obj.t==='type';
    case 'NoneType': return obj.t==='none';
    case 'function': return obj.t==='func';
    default: return null;
  }
}
function isInstanceOf(obj, cls){
  const bad = () => pyErr('TypeError', 'isinstance() arg 2 must be a type, a tuple of types, or a union');
  if(cls.t==='tuple') return cls.v.some(c => isInstanceOf(obj, c));
  if(cls.t==='class') return obj.t==='instance' && classInMRO(obj.cls, cls);
  if(cls.t==='builtin'){
    const k = builtinTypeKey(cls); const r = k===null ? null : primitiveIsInstance(obj, k);
    if(r===null) throw bad();
    return r;
  }
  if(cls.t==='type'){
    if(cls.name.startsWith('__main__.')){
      const want = cls.name.slice(9); let c = obj.t==='instance' ? obj.cls : null; const seen = new Set();
      const stack = c ? [c] : [];
      while(stack.length){ const k = stack.shift(); if(!k || seen.has(k)) continue; seen.add(k); if(k.name===want) return true; if(k.base) stack.push(k.base); if(k.extraBases) stack.push(...k.extraBases); }
      return false;
    }
    const r = primitiveIsInstance(obj, cls.name);
    return r===null ? typeName(obj)===cls.name : r;
  }
  throw bad();
}

/* ---------- methods on str / list / dict / bytes ---------- */

/* ---------- Batch C: extra builtins, sorting with key, bytes, virtual files ---------- */
function pySortArr(arr, keyFn, reverse){
  const keys = arr.map(x => keyFn ? applyCallable(keyFn, [x], {}) : x);
  const idx = arr.map((_, i) => i);
  idx.sort((a, b) => reverse ? pyCompare(keys[b], keys[a]) : pyCompare(keys[a], keys[b]));
  return idx.map(i => arr[i]);
}
function _noneKw(v){ return (v===undefined || v.t==='none') ? null : v; }
function toBytesLatin1(str){ // UTF-8 encode a JS string -> latin1 "byte string"
  let out=''; for(const b of new TextEncoder().encode(str)) out += String.fromCharCode(b); return out;
}
function fromBytesLatin1(bs){ const u=new Uint8Array([...bs].map(c=>c.charCodeAt(0)&255)); return new TextDecoder('utf-8',{fatal:false}).decode(u); }
function bytesRepr(bs){
  const q = (bs.includes("'") && !bs.includes('"')) ? '"' : "'"; let o='';
  for(const ch of bs){ const c=ch.charCodeAt(0);
    if(ch==='\\') o+='\\\\'; else if(ch===q) o+='\\'+q; else if(ch==='\n') o+='\\n'; else if(ch==='\r') o+='\\r'; else if(ch==='\t') o+='\\t';
    else if(c<32||c>126) o+='\\x'+c.toString(16).padStart(2,'0'); else o+=ch; }
  return 'b'+q+o+q;
}
/* in-memory virtual file system (per run) — no real disk access */
const __VFS = new Map();
function makeFile(path, mode){
  const m = mode || 'r'; const binary = m.includes('b');
  if(!/^[rwax]\+?b?$|^[rwax]b?\+?$/.test(m)) throw pyErr('ValueError',"invalid mode: '"+m+"'");
  let content = '';
  if(m[0]==='r'){ if(!__VFS.has(path)) throw pyErr('FileNotFoundError', "[Errno 2] No such file or directory: '"+path+"'"); content = __VFS.get(path); }
  else if(m[0]==='w'){ __VFS.set(path, ''); }
  else if(m[0]==='x'){ if(__VFS.has(path)) throw pyErr('FileExistsError', "[Errno 17] File exists: '"+path+"'"); __VFS.set(path,''); }
  else if(m[0]==='a'){ if(!__VFS.has(path)) __VFS.set(path,''); }
  const f = PyInstance(FILE_CLASS); f.file = {path, mode:m, pos:0, closed:false, binary, canRead: m[0]==='r'||m.includes('+'), canWrite: m[0]!=='r'||m.includes('+')};
  f.attrs.set('name', PyStr(path)); f.attrs.set('mode', PyStr(m));
  return f;
}
const FILE_CLASS = PyClass({name:'TextIOWrapper', methods:new Map(), base:null, staticMethods:new Map(), classAttrs:new Map()});
function fileMethod(f, name){
  const st = f.file; const chk = () => { if(st.closed) throw pyErr('ValueError','I/O operation on closed file.'); };
  const rd = () => { if(!st.canRead) throw pyErr('UnsupportedOperation','not readable'); };
  const wrap = s => st.binary ? PyBytes(s) : PyStr(s);
  const table = {
    read: (a)=>{ chk(); rd(); const all = __VFS.get(st.path)||''; const n = (a[0]&&a[0].t==='int'&&a[0].v>=0)?a[0].v:all.length-st.pos; const out = all.slice(st.pos, st.pos+n); st.pos += out.length; return wrap(out); },
    readline: ()=>{ chk(); rd(); const all = __VFS.get(st.path)||''; if(st.pos>=all.length) return wrap(''); let e = all.indexOf('\n', st.pos); e = e<0 ? all.length : e+1; const out = all.slice(st.pos, e); st.pos = e; return wrap(out); },
    readlines: ()=>{ chk(); rd(); const all = (__VFS.get(st.path)||'').slice(st.pos); st.pos += all.length; const out=[]; let i=0; while(i<all.length){ let e=all.indexOf('\n',i); e = e<0?all.length:e+1; out.push(wrap(all.slice(i,e))); i=e; } return PyList(out); },
    write: (a)=>{ chk(); if(!st.canWrite) throw pyErr('UnsupportedOperation','not writable'); const v = a[0]; if(st.binary ? v.t!=='bytes' : v.t!=='str') throw pyErr('TypeError', 'write() argument must be '+(st.binary?'bytes':'str')+', not '+typeName(v)); const cur = __VFS.get(st.path)||''; if(cur.length + v.v.length > 2000000) throw pyErr('MemoryError','virtual file too large (max 2,000,000 characters)'); if(st.mode[0]==='a'){ __VFS.set(st.path, cur+v.v); } else { __VFS.set(st.path, cur.slice(0,st.pos)+v.v+cur.slice(st.pos+v.v.length)); st.pos += v.v.length; } return PyInt(v.v.length); },
    writelines: (a)=>{ chk(); for(const x of iterate(a[0])) table.write([x]); return PyNone; },
    close: ()=>{ st.closed = true; return PyNone; },
    flush: ()=>PyNone, seek: (a)=>{ st.pos = Math.max(0,numOf(a[0])); return PyInt(st.pos); }, tell: ()=>PyInt(st.pos),
    __enter__: ()=>f, __exit__: ()=>{ st.closed = true; return PyBool(false); },
  };
  if(Object.prototype.hasOwnProperty.call(table, name)) return jsFn(table[name]);
  if(name==='closed') return PyBool(st.closed);
  return null;
}
function fileIter(f){ const out=[]; const r = fileMethod(f,'readlines').jsImpl([]); return r.v; }

Object.assign(BUILTINS, {
  pow: jsFn((a)=>{ if(a.length===3){ let b=numOf(a[0]),e=numOf(a[1]),m=numOf(a[2]),r=1; b%=m; while(e>0){ if(e&1) r=(r*b)%m; b=(b*b)%m; e=Math.floor(e/2); } return PyInt(r); } return evalBinop('**',a[0],a[1]); }),
  divmod: jsFn((a)=>PyTuple([evalBinop('//',a[0],a[1]), evalBinop('%',a[0],a[1])])),
  hex: jsFn((a)=>{ const n=numOf(a[0]); return PyStr((n<0?'-':'')+'0x'+Math.abs(n).toString(16)); }),
  bin: jsFn((a)=>{ const n=numOf(a[0]); return PyStr((n<0?'-':'')+'0b'+Math.abs(n).toString(2)); }),
  oct: jsFn((a)=>{ const n=numOf(a[0]); return PyStr((n<0?'-':'')+'0o'+Math.abs(n).toString(8)); }),
  iter: jsFn((a)=>{ const l = iterate(a[0]); return {t:'iterator', items:[...l], pos:0}; }),
  next: jsFn((a)=>{ const it=a[0]; if(it.t!=='iterator') throw pyErr('TypeError',"'"+typeName(it)+"' object is not an iterator"); if(it.pos>=it.items.length){ if(a.length>1) return a[1]; throw pyErr('StopIteration',''); } return it.items[it.pos++]; }),
  callable: jsFn((a)=>PyBool(['func','builtin','class','boundmethod'].includes(a[0].t))),
  hasattr: jsFn((a)=>{ try{ getAttr(a[0], pyStr(a[1])); return PyBool(true); }catch(e){ if(e instanceof PyException) return PyBool(false); throw e; } }),
  getattr: jsFn((a)=>{ try{ return getAttr(a[0], pyStr(a[1])); }catch(e){ if(e instanceof PyException && a.length>2) return a[2]; throw e; } }),
  setattr: jsFn((a)=>{ if(a[0].t==='instance') a[0].attrs.set(pyStr(a[1]), a[2]); return PyNone; }),
  id: jsFn((a)=>PyInt(((a[0].__id = a[0].__id || (++__idCounter)) * 8 + 140000000000))),
  hash: jsFn((a)=>{ const k=pyKey(a[0]); let h=0; for(let i=0;i<k.length;i++) h=(Math.imul(h,31)+k.charCodeAt(i))|0; return PyInt(h); }),
  bytes: jsFn((a)=>{ if(!a.length) return PyBytes(''); if(a[0].t==='str') return PyBytes(toBytesLatin1(a[0].v)); if(a[0].t==='int') return PyBytes('\0'.repeat(a[0].v)); return PyBytes(iterate(a[0]).map(x=>String.fromCharCode(numOf(x)&255)).join('')); }),
  frozenset: jsFn((a)=>PySet(a.length?[...iterate(a[0])]:[])),
  format: jsFn((a)=>PyStr(formatSpec(a[0], a[1]?pyStr(a[1]):''))),
  open: jsFn((a,kw)=>{ if(!a.length) throw pyErr('TypeError',"open() missing required argument 'file'"); return makeFile(pyStr(a[0]), a[1]?pyStr(a[1]):(kw&&kw.mode?pyStr(kw.mode):'r')); }),
  exit: jsFn(()=>{ throw pyErr('SystemExit',''); }), quit: jsFn(()=>{ throw pyErr('SystemExit',''); }),
  min: jsFn((a,kw)=>{ const items = a.length===1?iterate(a[0]):a; if(!items.length){ if(kw&&kw.default) return kw.default; throw pyErr('ValueError','min() arg is an empty sequence'); } const key=_noneKw(kw&&kw.key); const ks=items.map(x=>key?applyCallable(key,[x],{}):x); let bi=0; for(let i=1;i<items.length;i++) if(pyCompare(ks[i],ks[bi])<0) bi=i; return items[bi]; }),
  max: jsFn((a,kw)=>{ const items = a.length===1?iterate(a[0]):a; if(!items.length){ if(kw&&kw.default) return kw.default; throw pyErr('ValueError','max() arg is an empty sequence'); } const key=_noneKw(kw&&kw.key); const ks=items.map(x=>key?applyCallable(key,[x],{}):x); let bi=0; for(let i=1;i<items.length;i++) if(pyCompare(ks[i],ks[bi])>0) bi=i; return items[bi]; }),
  sorted: jsFn((a,kw)=>PyList(pySortArr([...iterate(a[0])], _noneKw(kw&&kw.key), !!(kw&&kw.reverse&&pyTruthy(kw.reverse))))),
  round: jsFn((a)=>{ const v=numOf(a[0]); const nd = (a[1]&&a[1].t!=='none')?numOf(a[1]):null;
    if(nd===null){ if(!Number.isFinite(v)) throw pyErr('OverflowError','cannot convert float infinity to integer'); const f=Math.floor(v), d=v-f; let r = d<0.5?f:d>0.5?f+1:(f%2===0?f:f+1); return PyInt(r); }
    const r = Number(v.toFixed(Math.max(0,Math.min(100,nd)))); return a[0].t==='int'?PyInt(v):PyFloat(r); }),
  sum: jsFn((a,kw)=>{ let acc = a[1]||(kw&&kw.start)||PyInt(0); for(const it of iterate(a[0])) acc = evalBinop('+', acc, it); return acc; }),
});
let __idCounter = 0;


/* ---------- Batch G: collections, string methods, strict int()/float() ---------- */
function _pyIntParse(str, base){
  let t = str.trim().replace(/_/g,''); let neg = false;
  if(/^[+-]/.test(t)){ neg = t[0]==='-'; t = t.slice(1); }
  if(base===0||base===undefined) base = 10;
  if(base===16) t = t.replace(/^0x/i,''); else if(base===2) t = t.replace(/^0b/i,''); else if(base===8) t = t.replace(/^0o/i,'');
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
  if(!t || ![...t.toLowerCase()].every(c => digits.includes(c))) return null;
  const n = parseInt(t, base); return neg ? -n : n;
}
Object.assign(BUILTINS, {
  int: jsFn((args, kw)=>{
    if(args.length===0) return PyInt(0);
    const v=args[0]; const base = args[1] ? numOf(args[1]) : (kw&&kw.base ? numOf(kw.base) : 10);
    if(v.t==='str'){ const n=_pyIntParse(v.v, base); if(n===null) throw pyErr('ValueError',"invalid literal for int() with base "+base+": "+pyRepr(v)); return PyInt(n); }
    if(v.t==='float'){ if(!Number.isFinite(v.v)) throw pyErr(Number.isNaN(v.v)?'ValueError':'OverflowError', Number.isNaN(v.v)?'cannot convert float NaN to integer':'cannot convert float infinity to integer'); return PyInt(Math.trunc(v.v)); }
    if(v.t==='int'||v.t==='bool') return PyInt(numOf(v));
    throw pyErr('TypeError',"int() argument must be a string, a bytes-like object or a real number, not '"+typeName(v)+"'");
  }),
  float: jsFn((args)=>{
    if(args.length===0) return PyFloat(0);
    const v=args[0];
    if(v.t==='str'){ const t=v.v.trim().replace(/_/g,'').toLowerCase();
      if(/^[+-]?(inf|infinity)$/.test(t)) return PyFloat(t[0]==='-'?-Infinity:Infinity); if(/^[+-]?nan$/.test(t)) return PyFloat(NaN);
      if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) throw pyErr('ValueError','could not convert string to float: '+pyRepr(v)); return PyFloat(parseFloat(t)); }
    if(isNum(v)) return PyFloat(numOf(v));
    throw pyErr('TypeError',"float() argument must be a string or a real number, not '"+typeName(v)+"'");
  }),
});
function strMethodsExtra(s){
  const sp = (str, sep, max, fromRight) => {
    if(sep===null){ const parts = str.trim().split(/\s+/).filter(Boolean); if(max>=0 && parts.length>max+1){ if(fromRight){ const head = parts.slice(0, parts.length-max).join(' '); return [head, ...parts.slice(parts.length-max)]; } const tail = str.trim().split(/\s+/); const first = tail.slice(0,max); let rest = str.trim(); for(const f of first){ rest = rest.replace(new RegExp('^\\s*'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*'),''); } return [...first, rest]; } return parts; }
    if(sep==='') throw pyErr('ValueError','empty separator');
    let parts = str.split(sep); if(max>=0 && parts.length>max+1){ if(fromRight){ const tail = parts.slice(parts.length-max); parts = [parts.slice(0,parts.length-max).join(sep), ...tail]; } else { const head = parts.slice(0,max); parts = [...head, parts.slice(max).join(sep)]; } } return parts; };
  const arg = (a,i,d)=> (a[i]!==undefined && a[i].t!=='none') ? a[i] : d;
  const stripSet = (a)=> a[0]&&a[0].t!=='none' ? pyStr(a[0]) : null;
  const doStrip = (str, chars, l, r)=>{ if(chars===null){ if(l) str=str.replace(/^\s+/,''); if(r) str=str.replace(/\s+$/,''); return str; } let i=0,j=str.length; if(l) while(i<j && chars.includes(str[i])) i++; if(r) while(j>i && chars.includes(str[j-1])) j--; return str.slice(i,j); };
  return {
    split: (a,kw)=>{ kw=kw||{}; const sepA = a[0]!==undefined ? a[0] : kw.sep; const mx = a[1]!==undefined ? numOf(a[1]) : (kw.maxsplit?numOf(kw.maxsplit):-1); return PyList(sp(s, sepA&&sepA.t!=='none'?pyStr(sepA):null, mx, false).map(PyStr)); },
    rsplit: (a,kw)=>{ kw=kw||{}; const sepA = a[0]!==undefined ? a[0] : kw.sep; const mx = a[1]!==undefined ? numOf(a[1]) : (kw.maxsplit?numOf(kw.maxsplit):-1); return PyList(sp(s, sepA&&sepA.t!=='none'?pyStr(sepA):null, mx, true).map(PyStr)); },
    splitlines: (a,kw)=>{ const keep = !!((a[0]&&pyTruthy(a[0]))||(kw&&kw.keepends&&pyTruthy(kw.keepends))); const out=[]; const re=/([^\r\n]*)(\r\n|\r|\n|$)/g; let m; while((m=re.exec(s)) && m[0]!==''){ out.push(keep?m[0]:m[1]); } return PyList(out.map(PyStr)); },
    strip: (a)=>PyStr(doStrip(s, stripSet(a), true, true)), lstrip: (a)=>PyStr(doStrip(s, stripSet(a), true, false)), rstrip: (a)=>PyStr(doStrip(s, stripSet(a), false, true)),
    partition: (a)=>{ const sep=pyStr(a[0]); const i=s.indexOf(sep); return i<0 ? PyTuple([PyStr(s),PyStr(''),PyStr('')]) : PyTuple([PyStr(s.slice(0,i)),PyStr(sep),PyStr(s.slice(i+sep.length))]); },
    rpartition: (a)=>{ const sep=pyStr(a[0]); const i=s.lastIndexOf(sep); return i<0 ? PyTuple([PyStr(''),PyStr(''),PyStr(s)]) : PyTuple([PyStr(s.slice(0,i)),PyStr(sep),PyStr(s.slice(i+sep.length))]); },
    ljust: (a)=>{ const w=numOf(a[0]), f=a[1]?pyStr(a[1]):' '; return PyStr(s+f.repeat(Math.max(0,w-[...s].length))); },
    rjust: (a)=>{ const w=numOf(a[0]), f=a[1]?pyStr(a[1]):' '; return PyStr(f.repeat(Math.max(0,w-[...s].length))+s); },
    center: (a)=>{ const w=numOf(a[0]), f=a[1]?pyStr(a[1]):' '; const pad=Math.max(0,w-[...s].length); const l=Math.floor(pad/2)+(pad&w&1); return PyStr(f.repeat(l)+s+f.repeat(pad-l)); },
    zfill: (a)=>{ const w=numOf(a[0]); const sg=/^[+-]/.test(s)?s[0]:''; const b=sg?s.slice(1):s; return PyStr(sg+'0'.repeat(Math.max(0,w-s.length))+b); },
    count: (a)=>{ const sub=pyStr(a[0]); if(sub==='') return PyInt([...s].length+1); let c=0,i=0; while((i=s.indexOf(sub,i))>=0){ c++; i+=sub.length; } return PyInt(c); },
    find: (a)=>PyInt(s.indexOf(pyStr(a[0]), a[1]?numOf(a[1]):0)), rfind: (a)=>PyInt(s.lastIndexOf(pyStr(a[0]))),
    index: (a)=>{ const i=s.indexOf(pyStr(a[0]), a[1]?numOf(a[1]):0); if(i<0) throw pyErr('ValueError','substring not found'); return PyInt(i); },
    rindex: (a)=>{ const i=s.lastIndexOf(pyStr(a[0])); if(i<0) throw pyErr('ValueError','substring not found'); return PyInt(i); },
    replace: (a)=>{ const o=pyStr(a[0]), n=pyStr(a[1]); const mx=a[2]?numOf(a[2]):-1; if(mx<0) return PyStr(s.split(o).join(n)); let out='',i=0,c=0; while(c<mx){ const j=s.indexOf(o,i); if(j<0) break; out+=s.slice(i,j)+n; i=j+o.length; c++; if(o==='') { out+=s[i]||''; i++; } } return PyStr(out+s.slice(i)); },
    startswith: (a)=>{ const p = a[0].t==='tuple' ? a[0].v.map(pyStr) : [pyStr(a[0])]; const st=a[1]?numOf(a[1]):0; return PyBool(p.some(x=>s.startsWith(x,st))); },
    endswith: (a)=>{ const p = a[0].t==='tuple' ? a[0].v.map(pyStr) : [pyStr(a[0])]; return PyBool(p.some(x=>s.endsWith(x))); },
    isalpha: ()=>PyBool(s.length>0 && /^\p{L}+$/u.test(s)), isdigit: ()=>PyBool(/^[0-9]+$/.test(s)), isdecimal: ()=>PyBool(/^[0-9]+$/.test(s)), isnumeric: ()=>PyBool(/^[0-9]+$/.test(s)),
    isalnum: ()=>PyBool(s.length>0 && /^[\p{L}0-9]+$/u.test(s)), isspace: ()=>PyBool(/^\s+$/.test(s)), isupper: ()=>PyBool(/[A-Z]/.test(s) && s===s.toUpperCase()), islower: ()=>PyBool(/[a-z]/.test(s) && s===s.toLowerCase()),
    isidentifier: ()=>PyBool(/^[A-Za-z_؀-ۿ][\w؀-ۿ]*$/.test(s)), isprintable: ()=>PyBool(!/[\x00-\x1f\x7f]/.test(s)), isascii: ()=>PyBool(/^[\x00-\x7f]*$/.test(s)),
    capitalize: ()=>PyStr(s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()), swapcase: ()=>PyStr([...s].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')),
    title: ()=>PyStr(s.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(m,p,c)=>p+c.toUpperCase())), casefold: ()=>PyStr(s.toLowerCase()),
    removeprefix: (a)=>{ const p=pyStr(a[0]); return PyStr(s.startsWith(p)?s.slice(p.length):s); }, removesuffix: (a)=>{ const p=pyStr(a[0]); return PyStr(p&&s.endsWith(p)?s.slice(0,s.length-p.length):s); },
    expandtabs: (a)=>PyStr(s.replace(/\t/g,' '.repeat(a[0]?numOf(a[0]):8))),
    encode: (a)=>PyBytes(toBytesLatin1(s)),
    join: (a)=>{ const items = iterate(a[0]); for(const x of items) if(x.t!=='str') throw pyErr('TypeError','sequence item '+items.indexOf(x)+': expected str instance, '+typeName(x)+' found'); return PyStr(items.map(x=>x.v).join(s)); },
    format_map: (a)=>PyStr(strFormat(s, [], Object.fromEntries(a[0].v.map(([k,v])=>[pyStr(k),v])))),
    __len__: ()=>PyInt([...s].length),
  };
}
/* ---------- collections ---------- */
function _newDict(pairs, kind, factory){ const d = PyDict(pairs||[]); if(kind){ d.kind = kind; d.factory = factory||null; } return d; }
function _dictFind(d,k){ return d.v.find(([k2])=>pyEquals(k,k2)); }
function counterMethod(obj, name){
  const bump = (k,n)=>{ const f=_dictFind(obj,k); if(f) f[1]=PyInt(numOf(f[1])+n); else obj.v.push([k,PyInt(n)]); };
  const addFrom = (src, sign)=>{ if(src.t==='dict') for(const [k,v] of src.v) bump(k, sign*numOf(v)); else for(const x of iterate(src)) bump(x, sign); };
  const t = {
    most_common: (a)=>{ const items = obj.v.map(([k,v])=>[k,v]); const idx = items.map((_,i)=>i); idx.sort((x,y)=>numOf(items[y][1])-numOf(items[x][1])||x-y); let out = idx.map(i=>PyTuple([items[i][0],items[i][1]])); if(a[0]&&a[0].t!=='none') out = out.slice(0,numOf(a[0])); return PyList(out); },
    elements: ()=>PyList([].concat(...obj.v.map(([k,v])=>new Array(Math.max(0,numOf(v))).fill(k)))),
    update: (a)=>{ if(a[0]) addFrom(a[0],1); return PyNone; }, subtract: (a)=>{ if(a[0]) addFrom(a[0],-1); return PyNone; },
    total: ()=>PyInt(obj.v.reduce((s,[,v])=>s+numOf(v),0)),
  };
  return Object.prototype.hasOwnProperty.call(t,name) ? jsFn(t[name]) : null;
}
function dequeMethod(obj, name){
  const arr = obj.v; const cap = ()=>{ if(obj.maxlen!=null) while(arr.length>obj.maxlen) arr.shift(); };
  const t = {
    appendleft: (a)=>{ arr.unshift(a[0]); if(obj.maxlen!=null) while(arr.length>obj.maxlen) arr.pop(); return PyNone; },
    append: (a)=>{ arr.push(a[0]); cap(); return PyNone; },
    popleft: ()=>{ if(!arr.length) throw pyErr('IndexError','pop from an empty deque'); return arr.shift(); },
    pop: ()=>{ if(!arr.length) throw pyErr('IndexError','pop from an empty deque'); return arr.pop(); },
    extendleft: (a)=>{ for(const x of iterate(a[0])) arr.unshift(x); return PyNone; },
    extend: (a)=>{ arr.push(...iterate(a[0])); cap(); return PyNone; },
    rotate: (a)=>{ const n = a[0]?numOf(a[0]):1; if(arr.length){ const k=((n%arr.length)+arr.length)%arr.length; arr.unshift(...arr.splice(arr.length-k,k)); } return PyNone; },
    clear: ()=>{ arr.length=0; return PyNone; },
  };
  return Object.prototype.hasOwnProperty.call(t,name) ? jsFn(t[name]) : null;
}
function _collectionsExt(m){
  m.set('Counter', jsFn((a)=>{ const d=_newDict([],'Counter',null); d.noInsert=true; if(a[0]) counterMethod(d,'update').jsImpl([a[0]]); return d; }));
  m.set('defaultdict', jsFn((a)=>{ const d=_newDict([],'defaultdict', a[0]&&a[0].t!=='none'?a[0]:null); return d; }));
  m.set('OrderedDict', jsFn((a)=>{ const d=_newDict([]); if(a[0]) for(const [k,v] of (a[0].t==='dict'?a[0].v:iterate(a[0]).map(x=>x.v))) d.v.push([k,v]); return d; }));
  m.set('deque', jsFn((a,kw)=>{ const l=PyList(a[0]?[...iterate(a[0])]:[]); l.kind='deque'; const ml=(a[1]&&a[1].t!=='none')?numOf(a[1]):(kw&&kw.maxlen&&kw.maxlen.t!=='none'?numOf(kw.maxlen):null); l.maxlen=ml; if(ml!=null) while(l.v.length>ml) l.v.shift(); return l; }));
  m.set('namedtuple', jsFn((a)=>{
    const name = pyStr(a[0]); const fields = a[1].t==='str' ? a[1].v.replace(/,/g,' ').split(/\s+/).filter(Boolean) : iterate(a[1]).map(pyStr);
    return jsFn((args,kw)=>{ if(args.length+Object.keys(kw||{}).length!==fields.length) throw pyErr('TypeError', name+'() takes '+fields.length+' positional arguments but '+args.length+' were given');
      const t = PyTuple(fields.map((f,i)=> i<args.length ? args[i] : kw[f])); t.nt = {name, fields}; return t; });
  }));
}
function lineSplit(src){
  src = src.replace(/\r\n?/g,'\n'); const n = src.length; const out = [];
  let i = 0, cur = '', depth = 0, q = null, tri = false, indent = 0, atStart = true, keepIndent = null;
  const flush = () => { const t = cur.trim(); if(t!=='') out.push({indent, text:t}); cur = ''; atStart = true; };
  while(i < n){
    const c = src[i];
    if(atStart && depth===0 && !q){
      let w = 0, j = i;
      if(keepIndent!==null){ w = keepIndent; keepIndent = null; }
      else { while(j<n && (src[j]===' '||src[j]==='\t')){ w += src[j]==='\t'?4:1; j++; } }
      if(j>=n){ i = j; break; }
      if(src[j]==='\n'){ i = j+1; continue; }
      if(src[j]==='#'){ while(j<n && src[j]!=='\n') j++; i = j+1; continue; }
      indent = w; atStart = false; i = (keepIndent===null && j>i) ? j : i; continue;
    }
    if(q){
      if(c==='\\'){ cur += c + (src[i+1]||''); i += 2; continue; }
      if(tri){ if(src.startsWith(q+q+q,i)){ cur += q+q+q; i += 3; q = null; tri = false; continue; } cur += c; i++; continue; }
      if(c===q){ cur += c; q = null; i++; continue; }
      if(c==='\n'){ q = null; flush(); i++; continue; }
      cur += c; i++; continue;
    }
    if(c==='"'||c==="'"){ if(src.startsWith(c+c+c,i)){ q = c; tri = true; cur += c+c+c; i += 3; } else { q = c; tri = false; cur += c; i++; } continue; }
    if(c==='#'){ while(i<n && src[i]!=='\n') i++; continue; }
    if('([{'.includes(c)) depth++; else if(')]}'.includes(c)) depth = Math.max(0,depth-1);
    if(c==='\\' && src[i+1]==='\n'){ cur += ' '; i += 2; continue; }
    if(c==='\n'){ if(depth>0){ cur += ' '; i++; continue; } flush(); i++; continue; }
    if(c===';' && depth===0){ const w = indent; flush(); keepIndent = w; i++; continue; }
    cur += c; i++;
  }
  if(cur.trim()!=='') flush();
  // inline bodies:  "if x: stmt"  ->  header + body line
  const res = [];
  for(const L of out){
    const m = /^(?:async\s+)?(if|elif|else|for|while|def|class|with|try|except|finally)\b/.exec(L.text);
    if(m && !L.text.endsWith(':')){
      let d = 0, qq = null, lam = 0, idx = -1;
      for(let k=0;k<L.text.length;k++){
        const ch = L.text[k];
        if(qq){ if(ch==='\\'){ k++; continue; } if(ch===qq) qq = null; continue; }
        if(ch==='"'||ch==="'"){ qq = ch; continue; }
        if('([{'.includes(ch)) d++; else if(')]}'.includes(ch)) d--;
        else if(d===0 && /[a-z]/.test(ch) && L.text.startsWith('lambda',k) && !/\w/.test(L.text[k-1]||' ') && !/\w/.test(L.text[k+6]||' ')) lam++;
        else if(d===0 && ch===':'){ if(lam>0){ lam--; continue; } idx = k; break; }
      }
      if(idx>0 && L.text.slice(idx+1).trim()!==''){ res.push({indent:L.indent, text:L.text.slice(0,idx+1).trim()}); res.push({indent:L.indent+1, text:L.text.slice(idx+1).trim()}); continue; }
    }
    res.push(L);
  }
  return res;
}

function builtinMethod(obj, name){
  if(obj.t==='matchobj'){
    const nG = obj.groups.length;
    const resolve = (g) => {
      if(g===undefined) return 0;
      if(g.t==='int' || g.t==='bool'){ const n = numOf(g); if(n<0 || n>nG) throw pyErr('IndexError','no such group'); return n; }
      if(g.t==='str'){ if(!Object.prototype.hasOwnProperty.call(obj.named, g.v)) throw pyErr('IndexError','no such group'); return g.v; }
      throw pyErr('IndexError','no such group');
    };
    const raw = (k) => k===0 ? obj.text : (typeof k==='string' ? obj.named[k] : obj.groups[k-1]);
    const val = (k) => { const v = raw(k); return v===undefined ? PyNone : PyStr(v); };
    const span = (k) => {
      if(k===0) return [obj.start, obj.end];
      const s = typeof k==='string' ? obj.namedSpans[k] : (obj.spans ? obj.spans[k-1] : null);
      if(s) return [s[0], s[1]];
      const v = raw(k);
      if(v!==undefined){ const i = obj.text.indexOf(v); if(i>=0) return [obj.start+i, obj.start+i+v.length]; }
      return [-1, -1];
    };
    const dflt = (a, kw) => a[0] || (kw && kw.default) || PyNone;
    const T = {
      group: (a) => a.length<=1 ? val(resolve(a[0])) : PyTuple(a.map(x => val(resolve(x)))),
      groups: (a, kw) => { const d = dflt(a, kw); return PyTuple(obj.groups.map(v => v===undefined ? d : PyStr(v))); },
      groupdict: (a, kw) => { const d = dflt(a, kw); return PyDict(obj.names.map(n => [PyStr(n), obj.named[n]===undefined ? d : PyStr(obj.named[n])])); },
      span: (a) => { const s = span(resolve(a[0])); return PyTuple([PyInt(s[0]), PyInt(s[1])]); },
      start: (a) => PyInt(span(resolve(a[0]))[0]),
      end: (a) => PyInt(span(resolve(a[0]))[1]),
    };
    if(Object.prototype.hasOwnProperty.call(T, name)) return jsFn(T[name]);
  }
  if(obj.t==='str'){
    const s = obj.v;
    const table = {
      upper: ()=>PyStr(s.toUpperCase()),
      lower: ()=>PyStr(s.toLowerCase()),
      strip: ()=>PyStr(s.trim()),
      lstrip: ()=>PyStr(s.replace(/^\s+/,'')),
      rstrip: ()=>PyStr(s.replace(/\s+$/,'')),
      split: (args)=>{ const sep = args[0]?pyStr(args[0]):null; const parts = sep? s.split(sep) : s.split(/\s+/).filter(Boolean); return PyList(parts.map(PyStr)); },
      join: (args)=>PyStr(iterate(args[0]).map(pyStr).join(s)),
      startswith: (args)=>PyBool(s.startsWith(pyStr(args[0]))),
      endswith: (args)=>PyBool(s.endsWith(pyStr(args[0]))),
      replace: (args)=>PyStr(s.split(pyStr(args[0])).join(pyStr(args[1]))),
      count: (args)=>PyInt(s.split(pyStr(args[0])).length-1),
      find: (args)=>PyInt(s.indexOf(pyStr(args[0]))),
      index: (args)=>{ const i=s.indexOf(pyStr(args[0])); if(i<0) throw pyErr('ValueError','substring not found'); return PyInt(i); },
      isdigit: ()=>PyBool(/^\d+$/.test(s)),
      isalpha: ()=>PyBool(/^[A-Za-z]+$/.test(s)),
      capitalize: ()=>PyStr(s.charAt(0).toUpperCase()+s.slice(1).toLowerCase()),
      title: ()=>PyStr(s.replace(/\w\S*/g, t=>t[0].toUpperCase()+t.slice(1).toLowerCase())),
      encode: ()=>PyBytes(toBytesLatin1(s)),
      format: (args,kwargs)=>PyStr(strFormat(s, args, kwargs||{})),
      zfill: (args)=>PyStr(s.padStart(numOf(args[0]),'0')),
    };
    { const ex = strMethodsExtra(s); if(Object.prototype.hasOwnProperty.call(ex,name)) return jsFn(ex[name]); }
    if(Object.prototype.hasOwnProperty.call(table,name)) return jsFn(table[name]);
  }
  if(obj.t==='bytes'){
    const table = { decode: ()=>PyStr(fromBytesLatin1(obj.v)), hex: ()=>PyStr([...obj.v].map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')) };
    if(Object.prototype.hasOwnProperty.call(table,name)) return jsFn(table[name]);
    if(name==='hexdigest') return jsFn(()=>PyStr(sha256Hex(obj.v)));
  }
  if(obj.t==='bytes-hash'){
    if(name==='hexdigest') return jsFn(()=>PyStr(obj.hexHash));
    if(name==='digest') return jsFn(()=>PyBytes(obj.hexHash.match(/../g).map(h=>String.fromCharCode(parseInt(h,16))).join('')));
    if(name==='update') return jsFn((a)=>{ obj.raw += _hashInput(a[0]); obj.hexHash = obj.hexHash.length===32 ? md5Hex(obj.raw) : obj.hexHash.length===40 ? sha1Hex(obj.raw) : sha256Hex({raw:obj.raw}); return PyNone; });
    if(name==='name') return PyStr(obj.hexHash.length===32?'md5':obj.hexHash.length===40?'sha1':'sha256');
  }
  if(obj.t==='dict' && obj.kind==='Counter'){ const cm = counterMethod(obj,name); if(cm) return cm; }
  if(obj.t==='list' && obj.kind==='deque'){ const dm = dequeMethod(obj,name); if(dm) return dm; }
  if(obj.t==='list'){
    const arr = obj.v;
    const table = {
      append: (args)=>{ arr.push(args[0]); return PyNone; },
      pop: (args)=>{ const idx = args[0]!==undefined?numOf(args[0]):arr.length-1; return arr.splice(idx,1)[0] || PyNone; },
      remove: (args)=>{ const idx = arr.findIndex(x=>pyEquals(x,args[0])); if(idx>=0) arr.splice(idx,1); return PyNone; },
      sort: (args,kwargs)=>{ const sorted = pySortArr([...arr], _noneKw(kwargs&&kwargs.key), !!(kwargs&&kwargs.reverse&&pyTruthy(kwargs.reverse))); arr.splice(0,arr.length,...sorted); return PyNone; },
      reverse: ()=>{ arr.reverse(); return PyNone; },
      count: (args)=>PyInt(arr.filter(x=>pyEquals(x,args[0])).length),
      index: (args)=>{ const i=arr.findIndex(x=>pyEquals(x,args[0])); if(i<0) throw pyErr('ValueError','not in list'); return PyInt(i); },
      insert: (args)=>{ arr.splice(numOf(args[0]),0,args[1]); return PyNone; },
      extend: (args)=>{ arr.push(...iterate(args[0])); return PyNone; },
      copy: ()=>PyList([...arr]),
    };
    if(Object.prototype.hasOwnProperty.call(table,name)) return jsFn(table[name]);
  }
  if(obj.t==='dict'){
    const table = {
      get: (args)=>{ const f=obj.v.find(([k])=>pyEquals(k,args[0])); return f?f[1]:(args[1]!==undefined?args[1]:PyNone); },
      keys: ()=>PyList(obj.v.map(([k])=>k)),
      values: ()=>PyList(obj.v.map(([,v])=>v)),
      items: ()=>PyList(obj.v.map(([k,v])=>PyTuple([k,v]))),
      update: (args)=>{ for(const [k,v] of args[0].v){ const f=obj.v.find(([k2])=>pyEquals(k,k2)); if(f) f[1]=v; else obj.v.push([k,v]); } return PyNone; },
      pop: (args)=>{ const idx=obj.v.findIndex(([k])=>pyEquals(k,args[0])); if(idx<0) return args[1]!==undefined?args[1]:PyNone; return obj.v.splice(idx,1)[0][1]; },
    };
    if(Object.prototype.hasOwnProperty.call(table,name)) return jsFn(table[name]);
  }
  if(obj.t==='set'){
    const table = {
      add: (args)=>{ if(!obj.v.some(x=>pyEquals(x,args[0]))) obj.v.push(args[0]); return PyNone; },
      remove: (args)=>{ const i=obj.v.findIndex(x=>pyEquals(x,args[0])); if(i>=0) obj.v.splice(i,1); return PyNone; },
    };
    if(Object.prototype.hasOwnProperty.call(table,name)) return jsFn(table[name]);
  }
  throw pyErr('AttributeError', "'"+typeName(obj)+"' object has no attribute '"+name+"'");
}

/* ---------- standard-library module stubs ---------- */

/* ---------- Batch E: hashes, float repr, json, std-module extensions ---------- */
function md5Hex(bs){
  const K=[],S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21]; for(let i=0;i<64;i++) K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
  const n=bs.length, by=[]; for(let i=0;i<n;i++) by.push(bs.charCodeAt(i)&255); by.push(0x80); while(by.length%64!==56) by.push(0);
  const lo=(n*8)>>>0, hi=Math.floor(n*8/4294967296)>>>0; for(let i=0;i<4;i++) by.push((lo>>>(8*i))&255); for(let i=0;i<4;i++) by.push((hi>>>(8*i))&255);
  let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;
  for(let o=0;o<by.length;o+=64){ const M=[]; for(let i=0;i<16;i++) M[i]=by[o+i*4]|(by[o+i*4+1]<<8)|(by[o+i*4+2]<<16)|(by[o+i*4+3]<<24);
    let A=a0,B=b0,C=c0,D=d0;
    for(let i=0;i<64;i++){ let F,g; if(i<16){F=(B&C)|(~B&D);g=i;} else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16;} else if(i<48){F=B^C^D;g=(3*i+5)%16;} else {F=C^(B|~D);g=(7*i)%16;}
      F=(F+A+K[i]+M[g])|0; A=D; D=C; C=B; const s=S[(i>>4)*4+(i%4)]; B=(B+((F<<s)|(F>>>(32-s))))|0; }
    a0=(a0+A)|0; b0=(b0+B)|0; c0=(c0+C)|0; d0=(d0+D)|0; }
  const hx=v=>{let r='';for(let i=0;i<4;i++) r+=((v>>>(8*i))&255).toString(16).padStart(2,'0');return r;};
  return hx(a0)+hx(b0)+hx(c0)+hx(d0);
}
function sha1Hex(bs){
  const n=bs.length, by=[]; for(let i=0;i<n;i++) by.push(bs.charCodeAt(i)&255); by.push(0x80); while(by.length%64!==56) by.push(0);
  const hi=Math.floor(n*8/4294967296)>>>0, lo=(n*8)>>>0; for(let i=3;i>=0;i--) by.push((hi>>>(8*i))&255); for(let i=3;i>=0;i--) by.push((lo>>>(8*i))&255);
  let h0=0x67452301,h1=0xEFCDAB89|0,h2=0x98BADCFE|0,h3=0x10325476,h4=0xC3D2E1F0|0; const rl=(x,s)=>(x<<s)|(x>>>(32-s));
  for(let o=0;o<by.length;o+=64){ const w=[]; for(let i=0;i<16;i++) w[i]=(by[o+i*4]<<24)|(by[o+i*4+1]<<16)|(by[o+i*4+2]<<8)|by[o+i*4+3];
    for(let i=16;i<80;i++) w[i]=rl(w[i-3]^w[i-8]^w[i-14]^w[i-16],1);
    let a=h0,b=h1,c=h2,d=h3,e=h4;
    for(let i=0;i<80;i++){ let f,k; if(i<20){f=(b&c)|(~b&d);k=0x5A827999;} else if(i<40){f=b^c^d;k=0x6ED9EBA1;} else if(i<60){f=(b&c)|(b&d)|(c&d);k=0x8F1BBCDC|0;} else {f=b^c^d;k=0xCA62C1D6|0;}
      const t=(rl(a,5)+f+e+k+w[i])|0; e=d; d=c; c=rl(b,30); b=a; a=t; }
    h0=(h0+a)|0; h1=(h1+b)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e)|0; }
  return [h0,h1,h2,h3,h4].map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
}
function pyFloatRepr(n){
  if(Number.isNaN(n)) return 'nan'; if(!Number.isFinite(n)) return n>0?'inf':'-inf';
  if(n===0) return Object.is(n,-0)?'-0.0':'0.0';
  const a=Math.abs(n);
  if(a>=1e16 || a<1e-4){ let s=n.toExponential(); return s.replace(/e([+-])(\d)$/,'e$10$2'); }
  if(Number.isInteger(n)) return n.toFixed(1);
  return String(n);
}
function pyToJson(v, o, level){
  const nl = o.indent!==null ? '\n'+' '.repeat(o.indent*(level+1)) : '', nlEnd = o.indent!==null ? '\n'+' '.repeat(o.indent*level) : '';
  switch(v.t){
    case 'none': return 'null'; case 'bool': return v.v?'true':'false'; case 'int': return String(v.v);
    case 'float': if(!Number.isFinite(v.v)) return Number.isNaN(v.v)?'NaN':(v.v>0?'Infinity':'-Infinity'); return pyFloatRepr(v.v);
    case 'str': { let s=JSON.stringify(v.v); if(o.ascii) s=s.replace(/[\u0080-￿]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0')); return s; }
    case 'list': case 'tuple': { if(!v.v.length) return '[]'; return '['+nl+v.v.map(x=>pyToJson(x,o,level+1)).join(o.itemSep+nl)+nlEnd+']'; }
    case 'dict': { if(!v.v.length) return '{}'; let ps=v.v.map(([k,val])=>{ let ks = k.t==='str'?k.v:(k.t==='int'||k.t==='float')?pyStr(k):k.t==='bool'?(k.v?'true':'false'):k.t==='none'?'null':null; if(ks===null) throw pyErr('TypeError','keys must be str, int, float, bool or None, not '+typeName(k)); return [ks,val]; });
      if(o.sort) ps.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
      return '{'+nl+ps.map(([ks,val])=>pyToJson(PyStr(ks),o,0)+o.keySep+pyToJson(val,o,level+1)).join(o.itemSep+nl)+nlEnd+'}'; }
    default: throw pyErr('TypeError','Object of type '+typeName(v)+' is not JSON serializable');
  }
}
function _mkHash(hex, raw){ return {t:'bytes-hash', hexHash:hex, raw}; }
function _hashInput(a){ if(!a) return ''; if(a.t==='bytes') return a.v; if(a.t==='str') throw pyErr('TypeError','Strings must be encoded before hashing'); return ''; }
const STD_EXT = {
  math: (m)=>{
    const f1=(n,fn)=>m.set(n, jsFn(a=>PyFloat(fn(numOf(a[0])))));
    ['sin','cos','tan','asin','acos','atan','exp','log2','log10','sinh','cosh','tanh'].forEach(n=>f1(n, Math[n]));
    m.set('sqrt', jsFn(a=>{ const x=numOf(a[0]); if(x<0) throw pyErr('ValueError','math domain error'); return PyFloat(Math.sqrt(x)); }));
    m.set('log', jsFn(a=>{ const x=numOf(a[0]); if(x<=0) throw pyErr('ValueError','math domain error'); return PyFloat(a[1]?Math.log(x)/Math.log(numOf(a[1])):Math.log(x)); }));
    m.set('fabs', jsFn(a=>PyFloat(Math.abs(numOf(a[0]))))); m.set('trunc', jsFn(a=>PyInt(Math.trunc(numOf(a[0])))));
    m.set('gcd', jsFn(a=>{ let x=Math.abs(numOf(a[0])),y=Math.abs(numOf(a[1])); while(y){ [x,y]=[y,x%y]; } return PyInt(x); }));
    m.set('lcm', jsFn(a=>{ let x=Math.abs(numOf(a[0])),y=Math.abs(numOf(a[1])),g=x,h=y; while(h){ [g,h]=[h,g%h]; } return PyInt(g? x/g*y:0); }));
    m.set('factorial', jsFn(a=>{ const n=numOf(a[0]); if(n<0) throw pyErr('ValueError','factorial() not defined for negative values'); let r=1; for(let i=2;i<=n;i++) r*=i; return PyInt(r); }));
    m.set('isqrt', jsFn(a=>PyInt(Math.floor(Math.sqrt(numOf(a[0])))))); m.set('hypot', jsFn(a=>PyFloat(Math.hypot(...a.map(numOf)))));
    m.set('degrees', jsFn(a=>PyFloat(numOf(a[0])*180/Math.PI))); m.set('radians', jsFn(a=>PyFloat(numOf(a[0])*Math.PI/180)));
    m.set('isnan', jsFn(a=>PyBool(Number.isNaN(numOf(a[0]))))); m.set('isinf', jsFn(a=>PyBool(!Number.isFinite(numOf(a[0]))&&!Number.isNaN(numOf(a[0])))));
    m.set('inf', PyFloat(Infinity)); m.set('nan', PyFloat(NaN)); m.set('tau', PyFloat(2*Math.PI));
  },
  random: (m)=>{
    m.set('seed', jsFn(a=>{ __seedState = a.length&&a[0].t!=='none' ? (Math.floor(numOf(a[0]))|0) : null; return PyNone; }));
    m.set('uniform', jsFn(a=>{ const lo=numOf(a[0]),hi=numOf(a[1]); return PyFloat(lo+(hi-lo)*__rand()); }));
    m.set('randrange', jsFn(a=>{ let lo=0,hi,st=1; if(a.length===1) hi=numOf(a[0]); else { lo=numOf(a[0]); hi=numOf(a[1]); if(a[2]) st=numOf(a[2]); } const n=Math.max(0,Math.ceil((hi-lo)/st)); if(!n) throw pyErr('ValueError','empty range for randrange()'); return PyInt(lo+st*Math.floor(__rand()*n)); }));
    m.set('shuffle', jsFn(a=>{ const arr=a[0].v; for(let i=arr.length-1;i>0;i--){ const j=Math.floor(__rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return PyNone; }));
    m.set('sample', jsFn(a=>{ const arr=[...iterate(a[0])], k=numOf(a[1]); if(k>arr.length) throw pyErr('ValueError','Sample larger than population or is negative'); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(__rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return PyList(arr.slice(0,k)); }));
    const ch=m.get('choice'); m.set('choice', jsFn(a=>{ const arr=iterate(a[0]); if(!arr.length) throw pyErr('IndexError','Cannot choose from an empty sequence'); return arr[Math.floor(__rand()*arr.length)]; }));
    m.set('randbytes', jsFn(a=>{ let s=''; for(let i=0;i<numOf(a[0]);i++) s+=String.fromCharCode(Math.floor(__rand()*256)); return PyBytes(s); }));
  },
  time: (m)=>{
    m.set('time', jsFn(()=>PyFloat(Date.now()/1000))); m.set('perf_counter', jsFn(()=>PyFloat(performance.now()/1000)));
    m.set('monotonic', jsFn(()=>PyFloat(performance.now()/1000))); m.set('sleep', jsFn(()=>PyNone));
    m.set('strftime', jsFn(a=>{ const d=new Date(); const p=n=>String(n).padStart(2,'0'); return PyStr(pyStr(a[0]).replace(/%Y/g,d.getFullYear()).replace(/%m/g,p(d.getMonth()+1)).replace(/%d/g,p(d.getDate())).replace(/%H/g,p(d.getHours())).replace(/%M/g,p(d.getMinutes())).replace(/%S/g,p(d.getSeconds()))); }));
  },
  string: (m)=>{
    m.set('ascii_lowercase', PyStr('abcdefghijklmnopqrstuvwxyz')); m.set('ascii_uppercase', PyStr('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
    m.set('ascii_letters', PyStr('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')); m.set('digits', PyStr('0123456789'));
    m.set('hexdigits', PyStr('0123456789abcdefABCDEF')); m.set('punctuation', PyStr('!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~')); m.set('whitespace', PyStr(' \t\n\r\x0b\x0c'));
  },
  os: (m)=>{
    const pm = m.get('path').attrs;
    const J=(a)=>{ let out=''; for(const x of a){ const s=pyStr(x); out = s.startsWith('/') ? s : (out===''||out.endsWith('/') ? out+s : out+'/'+s); } return out; };
    pm.set('join', jsFn(a=>PyStr(J(a)))); pm.set('basename', jsFn(a=>PyStr(pyStr(a[0]).split('/').pop())));
    pm.set('dirname', jsFn(a=>{ const s=pyStr(a[0]); const i=s.lastIndexOf('/'); return PyStr(i<0?'':(i===0?'/':s.slice(0,i))); }));
    pm.set('splitext', jsFn(a=>{ const s=pyStr(a[0]); const b=s.split('/').pop(); const i=b.lastIndexOf('.'); if(i<=0) return PyTuple([PyStr(s),PyStr('')]); return PyTuple([PyStr(s.slice(0,s.length-(b.length-i))),PyStr(b.slice(i))]); }));
    pm.set('isfile', jsFn(a=>PyBool(__VFS.has(pyStr(a[0]))))); pm.set('isabs', jsFn(a=>PyBool(pyStr(a[0]).startsWith('/'))));
    const oldEx = pm.get('exists'); pm.set('exists', jsFn(a=>__VFS.has(pyStr(a[0])) ? PyBool(true) : oldEx.jsImpl(a)));
    m.set('getcwd', jsFn(()=>PyStr('/home/user'))); m.set('listdir', jsFn(()=>PyList([...__VFS.keys()].map(PyStr))));
    m.set('getenv', jsFn(a=>a[1]||PyNone)); m.set('name', PyStr('posix')); m.set('sep', PyStr('/'));
    m.set('remove', jsFn(a=>{ const p=pyStr(a[0]); if(!__VFS.has(p)) throw pyErr('FileNotFoundError',"[Errno 2] No such file or directory: '"+p+"'"); __VFS.delete(p); return PyNone; }));
    m.set('unlink', m.get('remove')); m.set('urandom', jsFn(a=>{ let s=''; for(let i=0;i<numOf(a[0]);i++) s+=String.fromCharCode(Math.floor(__rand()*256)); return PyBytes(s); }));
  },
  hashlib: (m)=>{
    m.set('sha256', jsFn(a=>{ const raw=_hashInput(a[0]); return _mkHash(sha256Hex({raw}), raw); }));
    m.set('md5', jsFn(a=>{ const raw=_hashInput(a[0]); return _mkHash(md5Hex(raw), raw); }));
    m.set('sha1', jsFn(a=>{ const raw=_hashInput(a[0]); return _mkHash(sha1Hex(raw), raw); }));
  },
  json: (m)=>{
    m.set('dumps', jsFn((a,kw)=>{ kw=kw||{}; const ind = kw.indent && kw.indent.t==='int' ? kw.indent.v : null;
      const o = {indent:ind, sort: !!(kw.sort_keys&&pyTruthy(kw.sort_keys)), ascii: kw.ensure_ascii ? pyTruthy(kw.ensure_ascii) : true, itemSep: ind!==null?',':', ', keySep: ': '};
      if(kw.separators && kw.separators.t!=='none'){ const sv=kw.separators.v; o.itemSep=pyStr(sv[0]); o.keySep=pyStr(sv[1]); }
      return PyStr(pyToJson(a[0], o, 0)); }));
    const loads = m.get('loads'); m.set('loads', jsFn(a=>{ try{ return loads.jsImpl(a); }catch(e){ if(e instanceof SyntaxError) throw pyErr('JSONDecodeError', e.message); throw e; } }));
  },
  itertools: (m)=>{
    const perms=(arr,r)=>{ const out=[]; const used=new Array(arr.length).fill(false); const cur=[]; (function go(){ if(cur.length===r){ out.push(PyTuple([...cur])); return; } for(let i=0;i<arr.length;i++){ if(used[i]) continue; used[i]=true; cur.push(arr[i]); go(); cur.pop(); used[i]=false; } })(); return out; };
    m.set('permutations', jsFn(a=>{ const arr=iterate(a[0]); return PyList(perms(arr, a[1]?numOf(a[1]):arr.length)); }));
    m.set('combinations', jsFn(a=>{ const arr=iterate(a[0]), r=numOf(a[1]); const out=[]; (function go(s,cur){ if(cur.length===r){ out.push(PyTuple([...cur])); return; } for(let i=s;i<arr.length;i++){ cur.push(arr[i]); go(i+1,cur); cur.pop(); } })(0,[]); return PyList(out); }));
    m.set('product', jsFn((a,kw)=>{ let pools=a.map(x=>[...iterate(x)]); const rep = kw&&kw.repeat?numOf(kw.repeat):1; let all=[]; for(let i=0;i<rep;i++) all=all.concat(pools); let out=[[]]; for(const p of all){ const nx=[]; for(const o of out) for(const x of p) nx.push([...o,x]); out=nx; } if(out.length>200000) throw pyErr('MemoryError','product too large'); return PyList(out.map(PyTuple)); }));
    m.set('chain', jsFn(a=>PyList([].concat(...a.map(x=>[...iterate(x)])))));
    m.set('accumulate', jsFn(a=>{ const out=[]; let acc=null; for(const x of iterate(a[0])){ acc = acc===null ? x : (a[1]?applyCallable(a[1],[acc,x],{}):evalBinop('+',acc,x)); out.push(acc); } return PyList(out); }));
  },
};
function _finishModule(name, mod){
  if(Object.prototype.hasOwnProperty.call(STD_EXT, name)) STD_EXT[name](mod.attrs);
  return mod;
}
STD_EXT.collections = _collectionsExt;

function getStdModule(name){ return _finishModule(name, _getStdModuleBase(name)); }
function tryStdModule(name){
  try{ return getStdModule(name); }
  catch(e){ if(e instanceof PyException && e.excType==='ModuleNotFoundError') return null; throw e; }
}
/* resolves "a.b.c": returns {top: module a, leaf: module a.b.c}; unknown modules raise ModuleNotFoundError */
function importModulePath(name){
  const parts = name.split('.');
  const top = getStdModule(parts[0]);
  let cur = top, full = parts[0];
  for(let i=1;i<parts.length;i++){
    full += '.' + parts[i];
    let sub = cur.attrs.get(parts[i]);
    if(!(sub && sub.t==='module')){
      sub = tryStdModule(full);
      if(!sub) throw pyErr('ModuleNotFoundError', "No module named '"+full+"'");
      cur.attrs.set(parts[i], sub);
    }
    cur = sub;
  }
  return {top, leaf:cur};
}
function _getStdModuleBase(name){
  const mods = {
    dataclasses: ()=>{
      const m = new Map();
      m.set('dataclass', jsFn(a => (a.length && a[0] && a[0].t==='class') ? a[0] : jsFn(inner => inner[0])));
      m.set('field', jsFn((a, kw)=>{
        kw = kw || {};
        const hasDef = Object.prototype.hasOwnProperty.call(kw, 'default');
        const factory = (kw.default_factory && kw.default_factory.t!=='none') ? kw.default_factory : null;
        return {t:'fieldspec', hasDef: hasDef || !!factory, def: hasDef ? kw.default : undefined, factory};
      }));
      return PyModule('dataclasses', m);
    },
    typing: ()=>{
      const m = new Map();
      ['Any','List','Dict','Set','Tuple','Optional','Union','Callable','Iterable','Iterator','Sequence','Mapping','Type','Literal','Final','ClassVar','Generic']
        .forEach(n => m.set(n, PyNone));
      m.set('TypeVar', jsFn(()=>PyNone));
      return PyModule('typing', m);
    },
    math: ()=>{
      const m = new Map();
      m.set('sqrt', jsFn(a=>PyFloat(Math.sqrt(numOf(a[0])))));
      m.set('floor', jsFn(a=>PyInt(Math.floor(numOf(a[0])))));
      m.set('ceil', jsFn(a=>PyInt(Math.ceil(numOf(a[0])))));
      m.set('pow', jsFn(a=>PyFloat(Math.pow(numOf(a[0]),numOf(a[1])))));
      m.set('pi', PyFloat(Math.PI));
      m.set('e', PyFloat(Math.E));
      return PyModule('math', m);
    },
    random: ()=>{
      const m=new Map();
      m.set('randint', jsFn(a=>{ const lo=numOf(a[0]),hi=numOf(a[1]); return PyInt(Math.floor(__rand()*(hi-lo+1))+lo); }));
      m.set('random', jsFn(()=>PyFloat(__rand())));
      m.set('choice', jsFn(a=>{ const arr=iterate(a[0]); return arr[Math.floor(__rand()*arr.length)]; }));
      return PyModule('random', m);
    },
    re: ()=>{
      const m=new Map();
      m.set('search', jsFn(a=>{
        const pat = pyStr(a[0]), text = pyStr(a[1]);
        let re; try{ re = pyRegexToJs(pat,false,'d'); }catch(e){ re = pyRegexToJs(pat,false); }
        const res = re.exec(text);
        if(!res) return PyNone;
        return makeMatchObj(res);
      })),
      m.set('findall', jsFn(a=>{
        const pat = pyStr(a[0]), text=pyStr(a[1]);
        const re = pyRegexToJs(pat,true);
        const matches = [...text.matchAll(re)].map(m=>PyStr(m[0]));
        return PyList(matches);
      })),
      m.set('sub', jsFn(a=>{
        const pat=pyStr(a[0]), repl=pyStr(a[1]), text=pyStr(a[2]);
        return PyStr(text.replace(pyRegexToJs(pat,true), repl));
      }));
      return PyModule('re', m);
    },
    hashlib: ()=>{
      const m=new Map();
      m.set('sha256', jsFn(a=>{
        const data = a[0] ? (a[0].t==='bytes'?a[0].v:pyStr(a[0])) : '';
        return { t:'bytes-hash', hexHash: sha256Hex(data), 
          hexdigest: null }; // handled via builtinMethod dispatch below
      }));
      return PyModule('hashlib', m);
    },
    base64: ()=>{
      const m=new Map();
      m.set('b64encode', jsFn(a=>{
        const data = a[0].t==='bytes'?a[0].v:pyStr(a[0]);
        return PyBytes(btoa(data));
      }));
      m.set('b64decode', jsFn(a=>{
        const data = a[0].t==='bytes'?a[0].v:pyStr(a[0]);
        return PyBytes(atob(data));
      }));
      return PyModule('base64', m);
    },
    json: ()=>{
      const m=new Map();
      function toPy(v){
        if(v===null) return PyNone;
        if(typeof v==='string') return PyStr(v);
        if(typeof v==='number') return Number.isInteger(v)?PyInt(v):PyFloat(v);
        if(typeof v==='boolean') return PyBool(v);
        if(Array.isArray(v)) return PyList(v.map(toPy));
        return PyDict(Object.entries(v).map(([k,val])=>[PyStr(k), toPy(val)]));
      }
      function toJs(v){
        switch(v.t){ case 'str': return v.v; case 'int': case 'float': return v.v; case 'bool': return v.v; case 'none': return null;
          case 'list': return v.v.map(toJs); case 'dict': { const o={}; for(const [k,val] of v.v) o[pyStr(k)]=toJs(val); return o; } default: return null; }
      }
      m.set('loads', jsFn(a=>toPy(JSON.parse(pyStr(a[0])))));
      m.set('dumps', jsFn(a=>PyStr(JSON.stringify(toJs(a[0])))));
      return PyModule('json', m);
    },
    datetime: ()=>{
      const m=new Map();
      const dtMod = new Map();
      dtMod.set('now', jsFn(()=>{
        const d = new Date();
        const pad=(n,l=2)=>String(n).padStart(l,'0');
        const s = `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(),3)}000`;
        return PyStr(s);
      }));
      m.set('datetime', PyModule('datetime', dtMod));
      return PyModule('datetime', m);
    },
    os: ()=>{
      const pathMod = new Map();
      pathMod.set('exists', jsFn(a=>{ const VFS=['/','/etc','/etc/passwd','/etc/hosts','/etc/shadow','/etc/os-release','/tmp','/home','/var','/var/log','/var/log/syslog','/usr','/usr/bin','/bin','/root','/dev/null']; return PyBool(!!a[0] && a[0].t==='str' && VFS.includes(a[0].v)); }));
      const m = new Map();
      m.set('path', PyModule('path', pathMod));
      m.set('environ', PyDict([]));
      return PyModule('os', m);
    },
    sys: ()=>{
      const m=new Map();
      m.set('argv', PyList([PyStr('pysec_tool.py')]));
      return PyModule('sys', m);
    },
    threading: ()=>{
      const m=new Map();
      m.set('Thread', jsFn((args,kwargs)=>{
        const target = kwargs.target || args[0];
        const targs = kwargs.args ? iterate(kwargs.args) : [];
        const tkw = (kwargs.kwargs && kwargs.kwargs.t==='dict') ? Object.fromEntries(kwargs.kwargs.v.map(([k,v])=>[pyStr(k), v])) : {};
        let started = false;   // start() runs the target synchronously (no real threads in the browser sandbox)
        return { t:'instance', cls:{name:'Thread', methods:new Map([
          ['start', jsFn(()=>{ if(started) throw pyErr('RuntimeError','threads can only be started once'); started = true; applyCallable(target, targs, tkw); return PyNone; })],
          ['join', jsFn(()=>{ if(!started) throw pyErr('RuntimeError','cannot join thread before it is started'); return PyNone; })],
          ['is_alive', jsFn(()=>PyBool(false))],
        ]), staticMethods:new Map(), base:null}, attrs:new Map(),
          __threadTarget: target };
      }));
      return PyModule('threading', m);
    },
    socket: ()=>{
      const m=new Map();
      m.set('gethostname', jsFn(()=>PyStr('pysec-workstation')));
      m.set('AF_INET', PyInt(2));
      m.set('SOCK_STREAM', PyInt(1));
      m.set('SOCK_DGRAM', PyInt(2));
      const socketClass = {name:'socket', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      socketClass.methods.set('settimeout', jsFn(()=>PyNone));
      socketClass.methods.set('connect', jsFn(()=>PyNone));
      socketClass.methods.set('close', jsFn(()=>PyNone));
      m.set('socket', jsFn(()=>({t:'instance', cls:socketClass, attrs:new Map()})));
      return PyModule('socket', m);
    },
    abc: ()=>{
      const m = new Map();
      m.set('ABC', {t:'class', name:'ABC', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null});
      m.set('abstractmethod', jsFn(a=>{ if(a[0] && typeof a[0]==='object') a[0].abstract=true; return a[0]; }));
      return PyModule('abc', m);
    },
    enum: ()=>{
      const m = new Map();
      m.set('Enum', {t:'class', name:'Enum', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null, isEnumBase:true});
      return PyModule('enum', m);
    },
    functools: ()=>{
      const m = new Map();
      const lruWrap = (fn) => {
        const cache = new Map();
        return { t:'builtin', jsImpl: (posArgs, kw) => {
          const key = posArgs.map(x=>pyRepr(x)).join(',') + '|' + Object.keys(kw||{}).sort().map(k=>k+'='+pyRepr(kw[k])).join(',');
          if(cache.has(key)) return cache.get(key);
          const r = applyCallable(fn, posArgs, kw||{});
          cache.set(key, r);
          return r;
        }};
      };
      m.set('lru_cache', jsFn(a=>{
        const fn = a[0];
        if(fn && (fn.t==='func' || fn.t==='builtin' || fn.t==='boundmethod')) return lruWrap(fn);
        return jsFn(inner => lruWrap(inner[0]));      // used as @lru_cache(maxsize=...)
      }));
      m.set('cache', jsFn(a => lruWrap(a[0])));
      m.set('wraps', jsFn(() => jsFn(inner => inner[0])));
      m.set('reduce', jsFn(a=>{
        const fn = a[0]; const items = iterate(a[1]);
        let acc = a[2] !== undefined ? a[2] : items[0];
        const rest = a[2] !== undefined ? items : items.slice(1);
        for(const it of rest) acc = applyCallable(fn, [acc, it], {});
        return acc;
      }));
      return PyModule('functools', m);
    },
    itertools: ()=>{
      const m = new Map();
      m.set('chain', jsFn(a => PyList(a.flatMap(x=>iterate(x)))));
      m.set('count', jsFn(a => { const start = a[0]?numOf(a[0]):0; const out=[]; for(let i=0;i<10000;i++) out.push(PyInt(start+i)); return PyList(out); }));
      return PyModule('itertools', m);
    },
    logging: ()=>{
      const m = new Map();
      const emit = (level, a) => {
        (globalThis.__PY_STDOUT__ || (globalThis.__PY_STDOUT__=[])).push(level + ':root:' + a.map(x=>pyStr(x)).join(' '));
        return PyNone;
      };
      m.set('basicConfig', jsFn(()=>PyNone));
      m.set('debug', jsFn(a=>emit('DEBUG', a)));
      m.set('info', jsFn(a=>emit('INFO', a)));
      m.set('warning', jsFn(a=>emit('WARNING', a)));
      m.set('error', jsFn(a=>emit('ERROR', a)));
      m.set('critical', jsFn(a=>emit('CRITICAL', a)));
      m.set('DEBUG', PyInt(10)); m.set('INFO', PyInt(20)); m.set('WARNING', PyInt(30));
      m.set('ERROR', PyInt(40)); m.set('CRITICAL', PyInt(50));
      return PyModule('logging', m);
    },
    argparse: ()=>{
      const m = new Map();
      const nsClass = {name:'Namespace', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      const parserClass = {name:'ArgumentParser', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      parserClass.methods.set('add_argument', jsFn(()=>PyNone));
      parserClass.methods.set('parse_args', jsFn(()=>({t:'instance', cls:nsClass, attrs:new Map()})));
      m.set('ArgumentParser', jsFn(()=>({t:'instance', cls:parserClass, attrs:new Map()})));
      return PyModule('argparse', m);
    },
    subprocess: ()=>{
      const m = new Map();
      const cpClass = {name:'CompletedProcess', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      m.set('run', jsFn(a=>{
        const cmd = a[0];
        if(cmd && cmd.t==='str') throw pyErr('TypeError','string command with shell=True detected — use a list instead for safety');
        return {t:'instance', cls:cpClass, attrs:new Map([['returncode',PyInt(0)],['stdout',PyStr('')]])};
      }));
      return PyModule('subprocess', m);
    },
    asyncio: ()=>{
      const m = new Map();
      m.set('run', jsFn(a => a[0] !== undefined ? a[0] : PyNone));
      m.set('sleep', jsFn(()=>PyNone));
      return PyModule('asyncio', m);
    },
    unittest: ()=>{
      const m = new Map();
      const testCaseCls = {name:'TestCase', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      testCaseCls.methods.set('assertTrue', {jsImpl:(args)=>{ if(!pyTruthy(args[1])) throw pyErr('AssertionError','assertTrue failed'); return PyNone; }});
      testCaseCls.methods.set('assertFalse', {jsImpl:(args)=>{ if(pyTruthy(args[1])) throw pyErr('AssertionError','assertFalse failed'); return PyNone; }});
      testCaseCls.methods.set('assertEqual', {jsImpl:(args)=>{ if(!pyEquals(args[1],args[2])) throw pyErr('AssertionError','assertEqual failed: '+pyRepr(args[1])+' != '+pyRepr(args[2])); return PyNone; }});
      m.set('TestCase', testCaseCls);
      m.set('main', jsFn(()=>PyNone));
      return PyModule('unittest', m);
    },
    'unittest.mock': ()=>{
      const m = new Map();
      const mockClass = {name:'Mock', methods:new Map(), staticMethods:new Map(), members:new Map(), base:null};
      m.set('Mock', jsFn(()=>{
        const inst = {t:'instance', cls:mockClass, attrs:new Map([['return_value', PyNone]])};
        inst.__callable = () => inst.attrs.get('return_value');
        return inst;
      }));
      return PyModule('unittest.mock', m);
    },
  };
  if(Object.prototype.hasOwnProperty.call(mods, name)) return mods[name]();
  if(Object.prototype.hasOwnProperty.call(STD_EXT, name)) return PyModule(name, new Map());   // time, string, collections (filled by STD_EXT)
  throw pyErr('ModuleNotFoundError', "No module named '"+name+"'");
}

class PyNeedInput extends Error{ constructor(p){ super('input required'); this.prompt=p; } }
let __seedState = null;
function __rand(){
  if(__seedState===null) return Math.random();
  __seedState = (__seedState + 0x6D2B79F5) | 0; let t = Math.imul(__seedState ^ (__seedState>>>15), 1 | __seedState);
  t = (t + Math.imul(t ^ (t>>>7), 61 | t)) ^ t; return ((t ^ (t>>>14)) >>> 0) / 4294967296;
}
/* runPython(src, opts) — opts: function (legacy input callback) | {inputs:[], autoEmpty:bool, seed:int}.
   Input replay model: when input() has no queued answer, the run stops with needInput=true;
   the UI collects the answer and re-runs the program from the start with all answers (seeded RNG keeps it deterministic). */
function runPython(src, opts){
  globalThis.__PY_STDOUT__ = []; globalThis.__PY_PARTIAL__ = ''; __VFS.clear(); __idCounter = 0;
  let inputFn;
  if(typeof opts === 'function'){ inputFn = opts; __seedState = null; }
  else {
    opts = opts || {}; const q = opts.inputs || []; let qi = 0;
    __seedState = (typeof opts.seed === 'number') ? (opts.seed|0) : null;
    inputFn = (p) => {
      if(qi < q.length){ const v = String(q[qi++]); if(!opts.autoEmpty) globalThis.__PY_STDOUT__.push(p + v); return v; }
      if(opts.autoEmpty) return '';
      throw new PyNeedInput(p);
    };
  }
  globalThis.__PY_INPUT__ = inputFn;
  try{
    const program = parseProgram(src);
    const env = new Env(null);
    execBlock(program, env);
    if(globalThis.__PY_PARTIAL__){ globalThis.__PY_STDOUT__.push(globalThis.__PY_PARTIAL__); globalThis.__PY_PARTIAL__=''; }
    return { ok:true, output: globalThis.__PY_STDOUT__, error:null };
  } catch(e){
    if(globalThis.__PY_PARTIAL__){ globalThis.__PY_STDOUT__.push(globalThis.__PY_PARTIAL__); globalThis.__PY_PARTIAL__=''; }
    if(e instanceof PyNeedInput) return { ok:true, needInput:true, prompt:e.prompt, output: globalThis.__PY_STDOUT__, error:null };
    if(e instanceof PyException){
      return { ok:false, output: globalThis.__PY_STDOUT__, error: (e.excType||'Error') + (e.message?(': '+e.message):'') };
    }
    return { ok:false, output: globalThis.__PY_STDOUT__, error: 'Error: ' + e.message };
  }
}
