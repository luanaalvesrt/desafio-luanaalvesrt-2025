import { AbrigoAnimais } from "./abrigo-animais";

describe('Abrigo de Animais', () => {

  // Testes de validação de entrada
  test('Deve rejeitar animal inválido', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('CAIXA,RATO', 'RATO,BOLA', 'Lulu');
    expect(resultado.erro).toBe('Animal inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve rejeitar animal duplicado', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,BOLA', 'LASER,RATO', 'Rex,Rex');
    expect(resultado.erro).toBe('Animal inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve rejeitar brinquedo inválido', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,BOLA,PIPOCA', 'LASER,RATO', 'Rex');
    expect(resultado.erro).toBe('Brinquedo inválido');
    expect(resultado.lista).toBeFalsy();
  });

  test('Deve rejeitar brinquedo duplicado na mesma pessoa', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,BOLA,RATO', 'LASER,NOVELO', 'Rex');
    expect(resultado.erro).toBe('Brinquedo inválido');
    expect(resultado.lista).toBeFalsy();
  });

  // Testes de adoção básica
  test('Deve encontrar pessoa para um animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA', 'RATO,NOVELO', 'Rex,Fofo');
      expect(resultado.lista[0]).toBe('Fofo - abrigo');
      expect(resultado.lista[1]).toBe('Rex - pessoa 1');
      expect(resultado.lista.length).toBe(2);
      expect(resultado.erro).toBeFalsy();
  });

  test('Deve permitir intercalar brinquedos mantendo ordem', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,LASER',
      'BOLA,NOVELO,RATO,LASER', 'Mimi,Fofo,Rex,Bola');

      expect(resultado.lista[0]).toBe('Bola - abrigo');
      expect(resultado.lista[1]).toBe('Fofo - pessoa 2');
      expect(resultado.lista[2]).toBe('Mimi - abrigo');
      expect(resultado.lista[3]).toBe('Rex - abrigo');
      expect(resultado.lista.length).toBe(4);
      expect(resultado.erro).toBeFalsy();
  });

  // Testes específicos de gatos - não dividem brinquedos
  test('Gato deve ir para abrigo quando ambas pessoas têm seus brinquedos', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,LASER', 'BOLA,LASER', 'Mimi');
    expect(resultado.lista[0]).toBe('Mimi - abrigo');
    expect(resultado.erro).toBeFalsy();
  });

  test('Gato deve ir para pessoa 1 quando só ela tem todos os brinquedos', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,LASER', 'NOVELO,RATO', 'Mimi');
    expect(resultado.lista[0]).toBe('Mimi - pessoa 1');
    expect(resultado.erro).toBeFalsy();
  });

  test('Gato deve ir para pessoa 2 quando só ela tem todos os brinquedos', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('NOVELO,RATO', 'BOLA,LASER', 'Mimi');
    expect(resultado.lista[0]).toBe('Mimi - pessoa 2');
    expect(resultado.erro).toBeFalsy();
  });

  // Testes de ordem dos brinquedos
  test('Deve rejeitar quando brinquedos estão fora de ordem', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('BOLA,RATO', 'LASER,NOVELO', 'Rex');
    expect(resultado.lista[0]).toBe('Rex - abrigo');
    expect(resultado.erro).toBeFalsy();
  });

  test('Deve aceitar quando brinquedos estão na ordem correta mesmo com intercalação', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,CAIXA,BOLA', 'LASER,NOVELO', 'Rex');
    expect(resultado.lista[0]).toBe('Rex - pessoa 1');
    expect(resultado.erro).toBeFalsy();
  });

  // Testes de limite de 3 animais por pessoa
  test('Pessoa não pode levar mais de 3 animais', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA,LASER,CAIXA,NOVELO,SKATE',
      'CAIXA,NOVELO',
      'Rex,Mimi,Fofo,Bebe,Bola,Loco'
    );
   
    // Verificar que alguns animais vão para abrigo devido ao limite
    const pessoa1Count = resultado.lista.filter(item => item.includes('pessoa 1')).length;
    expect(pessoa1Count).toBeLessThanOrEqual(3);
    expect(resultado.erro).toBeFalsy();
  });

  // Testes específicos do Loco (jabuti)
  test('Loco deve ir para pessoa quando tem seus brinquedos e outro animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'SKATE,RATO',
      'BOLA,LASER',
      'Loco,Mimi'
    );
    expect(resultado.lista.find(item => item.includes('Loco'))).toBe('Loco - pessoa 1');
    expect(resultado.lista.find(item => item.includes('Mimi'))).toBe('Mimi - pessoa 2');
    expect(resultado.erro).toBeFalsy();
  });

  test('Loco deve ir para abrigo quando tem brinquedos mas não tem companhia animal', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'SKATE,RATO',
      'BOLA,LASER',
      'Loco'
    );
    expect(resultado.lista[0]).toBe('Loco - abrigo');
    expect(resultado.erro).toBeFalsy();
  });

  test('Loco não se importa com ordem dos brinquedos quando tem companhia', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,SKATE', // ordem invertida
      'BOLA,LASER',
      'Loco,Mimi'
    );
    expect(resultado.lista.find(item => item.includes('Loco'))).toBe('Loco - pessoa 1');
    expect(resultado.erro).toBeFalsy();
  });

  // Testes de casos complexos
  test('Deve processar múltiplos animais corretamente', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA,LASER',
      'CAIXA,NOVELO',
      'Rex,Mimi,Bola'
    );
   
    expect(resultado.lista).toContain('Bola - pessoa 2');
    expect(resultado.lista).toContain('Mimi - abrigo');
    expect(resultado.lista).toContain('Rex - pessoa 1');
    expect(resultado.lista.length).toBe(3);
    expect(resultado.erro).toBeFalsy();
  });

  test('Deve retornar lista em ordem alfabética', () => {
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA,LASER,CAIXA,NOVELO,SKATE',
      'BOLA,LASER',
      'Zero,Bebe,Mimi,Rex,Fofo,Bola,Loco'
    );
   
    // Verificar se está em ordem alfabética
    const nomes = resultado.lista.map(item => item.split(' - ')[0]);
    const nomesOrdenados = [...nomes].sort();
    expect(nomes).toEqual(nomesOrdenados);
    expect(resultado.erro).toBeFalsy();
  });

  // Teste de caso vazio
  test('Deve lidar com lista vazia de animais', () => {
    const resultado = new AbrigoAnimais().encontraPessoas('RATO,BOLA', 'LASER,NOVELO', '');
    expect(resultado.lista).toEqual([]);
    expect(resultado.erro).toBeFalsy();
  });

  // Testes adicionais de validação
  test('Deve validar todos os animais conhecidos', () => {
    const animaisValidos = ['Rex', 'Mimi', 'Fofo', 'Zero', 'Bola', 'Bebe', 'Loco'];
    const resultado = new AbrigoAnimais().encontraPessoas(
      'RATO,BOLA,LASER,CAIXA,NOVELO,SKATE',
      'BOLA,LASER,RATO,CAIXA,NOVELO,SKATE',
      animaisValidos.join(',')
    );
    expect(resultado.erro).toBeFalsy();
    expect(resultado.lista.length).toBe(7);
  });

  test('Deve validar todos os brinquedos conhecidos', () => {
    const brinquedosValidos = ['RATO', 'BOLA', 'LASER', 'CAIXA', 'NOVELO', 'SKATE'];
    const resultado = new AbrigoAnimais().encontraPessoas(
      brinquedosValidos.slice(0, 3).join(','),
      brinquedosValidos.slice(3).join(','),
      'Rex'
    );
    expect(resultado.erro).toBeFalsy();
  });
});
