// script.js

const ARRAY_SIZE = 8;
let array = new Array(ARRAY_SIZE).fill(null);
let secretPattern = [];
let level = 1;
let timer = 60;
let timerActive = false;
let timerInterval;

const levelConfigs = [
  { level: 1, patternLength: 2, reverse: false },
  { level: 2, patternLength: 3, reverse: false },
  { level: 3, patternLength: 3, reverse: true }
];

function randomPattern(length) {
  const pat = [];
  for(let i=0; i<length; i++)
    pat.push(Math.floor(Math.random() * 10));
  return pat;
}

function showArray() {
  const container = document.getElementById('array-container');
  container.innerHTML = '';
  for(let i=0;i<ARRAY_SIZE;i++) {
    const cell = document.createElement('div');
    cell.className = 'array-cell';
    if (array[i]!==null) cell.textContent = array[i];
    container.appendChild(cell);
  }
}

function playSound(id) {
  const audio = document.getElementById(id);
  audio.currentTime = 0;
  audio.play();
}

function feedback(msg, good=true) {
  const fb = document.getElementById('feedback');
  fb.textContent = msg;
  fb.style.color = good ? '#ffd803' : '#ff4b4b';
}

function insertAtIndex() {
  const value = Number(document.getElementById('insert-value').value);
  const index = Number(document.getElementById('insert-index').value);
  if(isNaN(value) || isNaN(index) || index<0 || index>=ARRAY_SIZE || value<0 || value>9) {
    feedback('Invalid input! Enter index 0-7 and value 0-9.', false);
    playSound('error'); return;
  }
  if(array[ARRAY_SIZE-1]!==null) {
    feedback('Array is full! Delete something first.', false);
    playSound('error'); return;
  }
  // Shift elements right from index
  for(let i=ARRAY_SIZE-1;i>index;i--) array[i]=array[i-1];
  array[index]=value;
  showArray();
  document.getElementsByClassName('array-cell')[index].classList.add('faded');
  feedback(`Inserted ${value} at index ${index}!`);
  playSound('beep');
}

function deleteAtIndex() {
  const index = Number(document.getElementById('delete-index').value);
  if(isNaN(index) || index<0 || index>=ARRAY_SIZE) {
    feedback('Invalid index! Enter 0-7.', false);
    playSound('error'); return;
  }
  if(array[index]===null) {
    feedback('Nothing to delete at that index.', false);
    playSound('error'); return;
  }
  document.getElementsByClassName('array-cell')[index].classList.add('shrink');
  setTimeout(()=> {
    for(let i=index;i<ARRAY_SIZE-1;i++) array[i]=array[i+1];
    array[ARRAY_SIZE-1]=null;
    showArray();
    feedback(`Deleted element at index ${index}.`);
    playSound('beep');
  }, 400);
}

function parsePattern(text) {
  return text.split(',').map(x => {
    let v = Number(x.trim());
    return isNaN(v) ? null : v;
  });
}

function arrayMatchesPattern(segment, pattern) {
  if(segment.length!==pattern.length) return false;
  for(let i=0;i<pattern.length;i++)
    if(segment[i]!==pattern[i]) return false;
  return true;
}

function searchPattern() {
  let text = document.getElementById('search-pattern').value;
  let pat = parsePattern(text);
  if(pat.some(x => x===null || x<0 || x>9)) {
    feedback('Enter a valid pattern (e.g. 1,2,3)', false);
    playSound('error'); return;
  }
  let arr = array.filter(x => x!==null);
  let foundIdx = -1;
  let reverse = levelConfigs[level-1].reverse;
  if(reverse) pat = pat.slice().reverse();
  let cells = document.getElementsByClassName('array-cell');
  let i=0;
  function highlightNext() {
    if(i > arr.length-pat.length) {
      feedback('Pattern not found.', false);
      Array.from(cells).forEach(c => c.classList.remove('highlight'));
      playSound('error');
      return;
    }
    Array.from(cells).forEach(c => c.classList.remove('highlight'));
    for(let j=0;j<pat.length;j++) {
      if(i+j < ARRAY_SIZE && array[i+j]!==null)
        cells[i+j].classList.add('highlight');
    }
    setTimeout(()=>{
      let seg = arr.slice(i,i+pat.length);
      if(arrayMatchesPattern(seg, pat)) {
        feedback('Pattern found!');
        foundIdx = i;
        playSound('beep');
        Array.from(cells).forEach(c => c.classList.remove('highlight'));
        for(let j=0;j<pat.length;j++) {
          cells[i+j].classList.add('highlight');
        }
        // Check for secret pattern
        if(isSecretPattern(pat)) levelComplete();
      }
      else {
        i++; highlightNext();
      }
    }, 550);
  }
  highlightNext();
}

function isSecretPattern(pat) {
  let target = secretPattern;
  let reverse = levelConfigs[level-1].reverse;
  if(reverse) target = target.slice().reverse();
  return pat.length === target.length && pat.every((v,i)=>v===target[i]);
}

function levelComplete() {
  feedback(`Level Complete! Secret pattern ${secretPattern.join(',')} found!`, true);
  playSound('victory');
  stopTimer();
  document.getElementById('nextLevel').disabled = false;
}

function resetArray() {
  array = new Array(ARRAY_SIZE).fill(null);
  showArray();
  feedback('Array reset.');
}

function generateSecretPattern() {
  let cfg = levelConfigs[level-1];
  secretPattern = randomPattern(cfg.patternLength);
  document.getElementById('secret-pattern').textContent = cfg.reverse ? secretPattern.slice().reverse().join(',') : secretPattern.join(',');
}

function startTimer() {
  timer = 60; timerActive = true;
  document.getElementById('timer').textContent = timer;
  timerInterval = setInterval(()=>{
    if(timerActive) {
      timer--;
      document.getElementById('timer').textContent = timer;
      if(timer<=0) {
        timerActive = false;
        clearInterval(timerInterval);
        feedback('⏳ Time is up!', false);
        document.getElementById('nextLevel').disabled = true;
        playSound('error');
      }
    }
  },1000);
}

function stopTimer() {
  timerActive = false;
  clearInterval(timerInterval);
}

function setupGame() {
  document.getElementById('level').textContent = level;
  generateSecretPattern();
  resetArray();
  showArray();
  startTimer();
  document.getElementById('nextLevel').disabled = true;
}

// Next Level
function nextLevel() {
  level = Math.min(level+1, levelConfigs.length);
  setupGame();
}

window.onload = setupGame;
