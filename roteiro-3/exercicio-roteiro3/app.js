$(document).ready(function () {

  const CHAVE = 'rascunho_pedido';
  const CHAVE_TEMA = 'tema';
  const CUPOM = 'ALUNO10';
  const PERCENTUAL = 0.10;
  const MENSAGEM_CUPOM = 'Cupom aplicado: 10% de desconto no subtotal.';

  let cupomAtivo = false;

  function formatarMoeda(valor) {
    return 'R$ ' + valor.toFixed(2).replace('.', ',');
  }

  function calcularTotal() {
    const precoLanche = parseFloat($('#select-lanche').val()) || 0;

    let somaAdicionais = 0;
    $('.check-adicional:checked').each(function () {
      somaAdicionais += parseFloat($(this).val()) || 0;
    });

    const qtd = parseInt($('#input-qtd').val()) || 1;
    const subtotal = (precoLanche + somaAdicionais) * qtd;
    const taxaEntrega = parseFloat($('#select-entrega').val()) || 0;
    const desconto = cupomAtivo ? subtotal * PERCENTUAL : 0;
    const totalGeral = Math.max(0, subtotal + taxaEntrega - desconto);

    $('#valor-lanche').text(formatarMoeda(precoLanche));
    $('#valor-adicionais').text(formatarMoeda(somaAdicionais));
    $('#valor-subtotal').text(formatarMoeda(subtotal));
    $('#valor-entrega').text(formatarMoeda(taxaEntrega));
    $('#valor-desconto').text(desconto > 0 ? '- ' + formatarMoeda(desconto) : formatarMoeda(0));
    $('#total-geral').text(formatarMoeda(totalGeral));
  }

  function mostrarFeedback(texto, classe) {
    $('#feedback-cupom').text(texto).removeClass('ok erro').addClass(classe);
  }

  function mostrarToast(texto) {
    $('#toast-texto').text(texto);
    bootstrap.Toast.getOrCreateInstance(document.getElementById('toast-salvo')).show();
  }

  function aplicarCupom() {
    const codigo = $('#input-cupom').val().trim().toUpperCase();

    if (codigo === '') {
      cupomAtivo = false;
      mostrarFeedback('', '');
    } else if (codigo === CUPOM) {
      cupomAtivo = true;
      mostrarFeedback(MENSAGEM_CUPOM, 'ok');
    } else {
      cupomAtivo = false;
      mostrarFeedback('Cupom inválido.', 'erro');
    }

    calcularTotal();
  }

  function ajustarQuantidade(passo) {
    const campo = $('#input-qtd');
    const minimo = parseInt(campo.attr('min')) || 1;
    const maximo = parseInt(campo.attr('max')) || 99;
    const atual = parseInt(campo.val()) || minimo;

    campo.val(Math.min(maximo, Math.max(minimo, atual + passo)));
    calcularTotal();
  }

  function salvarPedido() {
    const adicionais = $('.check-adicional:checked').map(function () {
      return $(this).val();
    }).get();

    const pedido = {
      lanche: $('#select-lanche').val(),
      qtd: $('#input-qtd').val(),
      entrega: $('#select-entrega').val(),
      adicionais: adicionais,
      cupom: cupomAtivo ? CUPOM : ''
    };

    localStorage.setItem(CHAVE, JSON.stringify(pedido));
    mostrarToast('Pedido salvo neste navegador.');
  }

  function restaurarPedido() {
    const salvo = localStorage.getItem(CHAVE);
    if (!salvo) return;

    let pedido;
    try {
      pedido = JSON.parse(salvo);
    } catch (erro) {
      localStorage.removeItem(CHAVE);
      return;
    }

    const adicionais = pedido.adicionais || [];

    $('#select-lanche').val(pedido.lanche);
    $('#input-qtd').val(pedido.qtd);
    $('#select-entrega').val(pedido.entrega);

    $('.check-adicional').each(function () {
      $(this).prop('checked', adicionais.indexOf($(this).val()) !== -1);
    });

    if (pedido.cupom === CUPOM) {
      $('#input-cupom').val(pedido.cupom);
      cupomAtivo = true;
      mostrarFeedback(MENSAGEM_CUPOM, 'ok');
    }
  }

  function temaEfetivo() {
    const forcado = document.documentElement.getAttribute('data-theme');
    if (forcado) return forcado;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function atualizarIconeTema(tema) {
    $('#icone-tema').attr('class', tema === 'dark' ? 'bi bi-sun' : 'bi bi-moon');
  }

  function alternarTema() {
    const novo = temaEfetivo() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', novo);
    localStorage.setItem(CHAVE_TEMA, novo);
    atualizarIconeTema(novo);
  }

  function limparPedido() {
    localStorage.removeItem(CHAVE);

    $('#select-lanche').val('0');
    $('#select-entrega').val('0');
    $('#input-qtd').val(1);
    $('#input-cupom').val('');
    $('.check-adicional').prop('checked', false);

    cupomAtivo = false;
    mostrarFeedback('', '');
    calcularTotal();
    mostrarToast('Pedido limpo.');
  }

  $('#select-lanche, #select-entrega, .check-adicional').on('change', calcularTotal);

  $('#input-qtd').on('input change', calcularTotal);

  $('#input-cupom').on('input', function () {
    if (cupomAtivo) {
      cupomAtivo = false;
      mostrarFeedback('', '');
      calcularTotal();
    }
  });

  $('#input-cupom').on('keydown', function (evento) {
    if (evento.key === 'Enter') aplicarCupom();
  });

  $('#btn-menos').on('click', function () {
    ajustarQuantidade(-1);
  });

  $('#btn-mais').on('click', function () {
    ajustarQuantidade(1);
  });

  $('#btn-cupom').on('click', aplicarCupom);
  $('#btn-finalizar').on('click', salvarPedido);
  $('#btn-limpar').on('click', limparPedido);
  $('#btn-tema').on('click', alternarTema);

  atualizarIconeTema(temaEfetivo());
  restaurarPedido();
  calcularTotal();

});
