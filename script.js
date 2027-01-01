// 가격 실시간 계산 로직
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('calculatorForm');
  const totalPriceDisplay = document.getElementById('totalPriceDisplay');

  function calculateTotal() {
    let total = 0;

    // 메인 세트 (Radio)
    const selectedRadio = form.querySelector('input[name="mainSet"]:checked');
    if (selectedRadio) {
      total += parseInt(selectedRadio.value, 10) || 0;
    }

    // 추가 옵션 (Checkbox)
    const checkedBoxes = form.querySelectorAll('input[type="checkbox"]:checked');
    checkedBoxes.forEach(box => {
      total += parseInt(box.value, 10) || 0;
    });

    // 천단위 콤마 생성
    totalPriceDisplay.textContent = total.toLocaleString() + ' 원';
  }

  form.addEventListener('change', calculateTotal);
});

// 클립보드 복사 헬퍼 (iframe / 구형 환경 폴백 포함)
function copyTextToClipboard(text, onSuccess, onFail) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(onSuccess)
      .catch(() => fallbackCopy(text, onSuccess, onFail));
  } else {
    fallbackCopy(text, onSuccess, onFail);
  }
}

function fallbackCopy(text, onSuccess, onFail) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      onSuccess();
    } else {
      onFail();
    }
  } catch (err) {
    console.error('클립보드 복사 오류:', err);
    onFail();
  } finally {
    document.body.removeChild(textarea);
  }
}

// 선택한 옵션 견적 요약 즉시 복사
function copyOrderSummary() {
  const form = document.getElementById('calculatorForm');
  const selectedRadio = form.querySelector('input[name="mainSet"]:checked');
  const checkedBoxes = form.querySelectorAll('input[type="checkbox"]:checked');
  const totalPrice = document.getElementById('totalPriceDisplay').textContent;

  if (!selectedRadio && checkedBoxes.length === 0) {
    alert('선택된 옵션이 없습니다.');
    return;
  }

  let text = `[ 유칼 작가 커미션 견적 요약 ]\n`;
  if (selectedRadio) {
    const mainPrice = parseInt(selectedRadio.value, 10) || 0;
    text += `- 오마카세 ${selectedRadio.dataset.name} (+${mainPrice.toLocaleString()}원)\n`;
  }
  if (checkedBoxes.length > 0) {
    text += `- 추가 옵션:\n`;
    checkedBoxes.forEach(box => {
      const optPrice = parseInt(box.value, 10) || 0;
      text += `  * ${box.dataset.name} (+${optPrice.toLocaleString()}원)\n`;
    });
  }
  text += `------------------------\n총 예상 금액: ${totalPrice}`;

  copyTextToClipboard(
    text,
    () => alert('선택하신 견적 요약이 클립보드에 복사되었습니다!'),
    () => alert('복사에 실패했습니다. 브라우저 권한을 확인해 주세요.')
  );
}



// 신청서 양식 복사 기능
function copyApplicationForm() {
  const set = document.getElementById('f_set').value || '(미입력)';
  const ch = document.getElementById('f_ch').value || '(미입력)';
  const concept = document.getElementById('f_concept').value || '(미입력)';
  const parts = document.getElementById('f_parts').value || '(미입력)';
  const qa = document.getElementById('f_qa').value || '(미입력)';
  const formText = `[ 유칼 작가 3D 커미션 신청서 ]
1. 방송 활동명 / 방송 링크: ${set}
2. 컨셉 및 참고 이미지 설명: ${ch}
3. 필요한 요소 설명: ${concept}
4. 채팅창 모양: ${parts}
5. 기타 요청 및 질문: ${qa}
----------------------------------------`;

  copyTextToClipboard(
    formText,
    () => alert('작성하신 신청서 내용이 클립보드에 복사되었습니다.'),
    () => alert('복사에 실패했습니다. 직접 드래그해서 복사해주세요.')
  );
}



// FAQ 아코디언 토글
function toggleFaq(element) {
  const parent = element.parentElement;
  parent.classList.toggle('open');
}
// ==========================================
// 포트폴리오 슬라이더 제어 로직
// ==========================================
let currentSlide = 0;

function updateSlider() {
  const track = document.getElementById('portfolioTrack');
  const counter = document.getElementById('sliderCounter');
  const dots = document.querySelectorAll('.slider-dot');
  if (!track) return;

  const totalSlides = track.children.length;
  track.style.transform = `translateX(-${currentSlide * 100}%)`;

  if (counter) {
    counter.textContent = `${currentSlide + 1} / ${totalSlides}`;
  }

  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentSlide);
  });
}

function moveSlide(step) {
  const track = document.getElementById('portfolioTrack');
  if (!track) return;

  const totalSlides = track.children.length;
  currentSlide = (currentSlide + step + totalSlides) % totalSlides;
  updateSlider();
}

function goToSlide(index) {
  currentSlide = index;
  updateSlider();
}

document.addEventListener('DOMContentLoaded', () => {
  const track = document.getElementById('portfolioTrack');
  const dotsContainer = document.getElementById('sliderDots');
  if (!track || !dotsContainer) return;

  const totalSlides = track.children.length;
  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = i === 0 ? 'slider-dot active' : 'slider-dot';
    dot.setAttribute('aria-label', `${i + 1}번 사진 보기`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  updateSlider();
});
