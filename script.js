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

// 포트폴리오 필터링 기능
function filterPortfolio(category, element) {
  const buttons = document.querySelectorAll('.tab-btn');
  buttons.forEach(btn => btn.classList.remove('active'));
  element.classList.add('active');

  const items = document.querySelectorAll('.pf-item');
  items.forEach(item => {
    if (category === 'all' || item.classList.contains(category)) {
      item.style.display = 'block';
    } else {
      item.style.display = 'none';
    }
  });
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

// ==========================================
// 라이트박스 팝업 제어 로직
// ==========================================
function openModal(cardElement) {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');

  const img = cardElement.querySelector('.pf-img-box img');
  const title = cardElement.querySelector('.pf-title');
  const desc = cardElement.querySelector('.pf-desc');

  if (img) modalImg.src = img.src;
  if (title) modalTitle.textContent = title.textContent;
  if (desc) modalDesc.textContent = desc.textContent;

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeModal(event) {
  const modal = document.getElementById('imageModal');
  modal.classList.remove('show');
  document.body.style.overflow = 'auto';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

// FAQ 아코디언 토글
function toggleFaq(element) {
  const parent = element.parentElement;
  parent.classList.toggle('open');
}

function getIframeCenterOffset() {
  const modal = document.getElementById('imageModal');
  if (!modal) return 0;

  // 단독 페이지로 열렸을 때는 fixed 중앙 정렬 그대로 사용
  if (window.self === window.top) return 0;

  try {
    // 같은 출처일 때만 부모 스크롤/뷰포트 계산 가능
    const frameEl = window.frameElement;
    if (frameEl && window.parent) {
      const parentRect = frameEl.getBoundingClientRect();
      const visibleTop = Math.max(0, -parentRect.top);
      const visibleHeight = Math.min(window.parent.innerHeight, window.innerHeight);
      const modalCenter = modal.getBoundingClientRect().height / 2;
      return visibleTop + visibleHeight / 2 - modal.clientHeight / 2;
    }
  } catch (e) {
    // 크로스 오리진 iframe(아트머그 등)은 아래 폴백으로 처리
  }

  // 크로스 오리진 폴백: 현재 iframe 영역 내 세로 중앙 보정
  const rect = modal.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  return Math.max(0, (viewportHeight - rect.height) * 0.15 - rect.top * 0);
}

function openModal(cardElement) {
  const modal = document.getElementById('imageModal');
  const modalContent = modal.querySelector('.modal-content');
  const modalImg = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');

  const img = cardElement.querySelector('.pf-img-box img');
  const title = cardElement.querySelector('.pf-title');
  const desc = cardElement.querySelector('.pf-desc');

  if (img) modalImg.src = img.src;
  if (title) modalTitle.textContent = title.textContent;
  if (desc) modalDesc.textContent = desc.textContent || '';

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => {
    const offsetY = getIframeCenterOffset();
    if (modalContent) {
      modalContent.style.setProperty('--modal-offset-y', `${offsetY}px`);
    }
  });
}

function closeModal(event) {
  if (event && event.target && event.currentTarget && event.target !== event.currentTarget) {
    return;
  }
  const modal = document.getElementById('imageModal');
  const modalContent = modal.querySelector('.modal-content');
  modal.classList.remove('show');
  if (modalContent) {
    modalContent.style.setProperty('--modal-offset-y', '0px');
  }
  document.body.style.overflow = 'auto';
}
