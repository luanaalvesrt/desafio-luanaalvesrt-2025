class AbrigoAnimais {

  constructor() {
    // Definindo os animais válidos e seus brinquedos favoritos
    this.animais = {
      'Rex': { tipo: 'cão', brinquedos: ['RATO', 'BOLA'] },
      'Mimi': { tipo: 'gato', brinquedos: ['BOLA', 'LASER'] },
      'Fofo': { tipo: 'gato', brinquedos: ['BOLA', 'RATO', 'LASER'] },
      'Zero': { tipo: 'gato', brinquedos: ['RATO', 'BOLA'] },
      'Bola': { tipo: 'cão', brinquedos: ['CAIXA', 'NOVELO'] },
      'Bebe': { tipo: 'cão', brinquedos: ['LASER', 'RATO', 'BOLA'] },
      'Loco': { tipo: 'jabuti', brinquedos: ['SKATE', 'RATO'] }
    };

    this.brinquedosValidos = ['RATO', 'BOLA', 'LASER', 'CAIXA', 'NOVELO', 'SKATE'];
  }

  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    // Validar entrada vazia
    if (!ordemAnimais || ordemAnimais.trim() === '') {
      return { lista: [] };
    }

    // Converter strings em arrays
    const brinquedos1 = brinquedosPessoa1 ? brinquedosPessoa1.split(',').map(b => b.trim()) : [];
    const brinquedos2 = brinquedosPessoa2 ? brinquedosPessoa2.split(',').map(b => b.trim()) : [];
    const animaisList = ordemAnimais.split(',').map(animal => animal.trim());
   
    // Validar entrada
    const validationResult = this.validarEntrada(animaisList, brinquedos1, brinquedos2);
    if (validationResult.erro) {
      return validationResult;
    }

    // Verificar conflitos de brinquedos para gatos
    const animaisComConflito = this.verificarConflitosBrinquedos(animaisList, brinquedos1, brinquedos2);

    // Processar cada animal
    const resultados = [];
    const pessoa1Animais = [];
    const pessoa2Animais = [];

    for (const nomeAnimal of animaisList) {
      const animal = this.animais[nomeAnimal];
     
      // Se o animal tem conflito, vai para abrigo
      if (animaisComConflito.includes(nomeAnimal)) {
        resultados.push(`${nomeAnimal} - abrigo`);
        continue;
      }
     
      // Verificar se cada pessoa pode adotar
      const pessoa1Pode = this.podeAdotar(nomeAnimal, animal, brinquedos1, animaisList);
      const pessoa2Pode = this.podeAdotar(nomeAnimal, animal, brinquedos2, animaisList);
     
      // Verificar limite de 3 animais
      const pessoa1PodeReceberMais = pessoa1Animais.length < 3;
      const pessoa2PodeReceberMais = pessoa2Animais.length < 3;

      let destino = 'abrigo';

      // Regra 4: Se ambas podem adotar, vai para o abrigo
      if (pessoa1Pode && pessoa2Pode && pessoa1PodeReceberMais && pessoa2PodeReceberMais) {
        destino = 'abrigo';
      }
      // Verificar quem pode adotar considerando o limite
      else if (pessoa1Pode && pessoa1PodeReceberMais) {
        destino = 'pessoa 1';
      }
      else if (pessoa2Pode && pessoa2PodeReceberMais) {
        destino = 'pessoa 2';
      }

      // Aplicar resultado
      if (destino === 'pessoa 1') {
        pessoa1Animais.push(nomeAnimal);
        resultados.push(`${nomeAnimal} - pessoa 1`);
      } else if (destino === 'pessoa 2') {
        pessoa2Animais.push(nomeAnimal);
        resultados.push(`${nomeAnimal} - pessoa 2`);
      } else {
        resultados.push(`${nomeAnimal} - abrigo`);
      }
    }

    // Ordenar alfabeticamente
    resultados.sort();

    return { lista: resultados, erro: false };
  }

  verificarConflitosBrinquedos(animaisList, brinquedos1, brinquedos2) {
    const animaisComConflito = [];
   
    // Para cada pessoa, verificar se há conflitos de brinquedos entre gatos e outros animais
    for (const pessoa of [{ brinquedos: brinquedos1, nome: 'pessoa1' }, { brinquedos: brinquedos2, nome: 'pessoa2' }]) {
      const animaisQueQueremEstaPessoa = [];
     
      // Identificar quais animais querem esta pessoa
      for (const nomeAnimal of animaisList) {
        const animal = this.animais[nomeAnimal];
        if (this.podeAdotar(nomeAnimal, animal, pessoa.brinquedos, animaisList)) {
          animaisQueQueremEstaPessoa.push({ nome: nomeAnimal, animal });
        }
      }
     
      // Verificar se há gatos em conflito
      const gatos = animaisQueQueremEstaPessoa.filter(item => item.animal.tipo === 'gato');
      const outrosAnimais = animaisQueQueremEstaPessoa.filter(item => item.animal.tipo !== 'gato');
     
      for (const gato of gatos) {
        for (const outro of outrosAnimais) {
          // Verificar se compartilham algum brinquedo
          const brinquedosCompartilhados = gato.animal.brinquedos.filter(b =>
            outro.animal.brinquedos.includes(b)
          );
         
          if (brinquedosCompartilhados.length > 0) {
            animaisComConflito.push(gato.nome);
          }
        }
      }
    }
   
    return animaisComConflito;
  }

  podeAdotarComBrinquedosDisponiveis(nomeAnimal, animal, brinquedosDisponiveis, todosAnimais) {
    // Regra 6: Loco não se importa com ordem se tem companhia
    if (nomeAnimal === 'Loco') {
      // Se está sozinho, vai para abrigo independente dos brinquedos
      if (todosAnimais.length === 1) {
        return false;
      }
      // Se tem companhia, não se importa com ordem
      return animal.brinquedos.every(brinquedo => brinquedosDisponiveis.includes(brinquedo));
    }

    // Para outros animais, verificar ordem
    return this.temBrinquedosNaOrdem(animal.brinquedos, brinquedosDisponiveis);
  }

  determinarDestinoFinal(info, pessoa1Animais, pessoa2Animais) {
    // Verificar limite de 3 animais
    const pessoa1PodeReceberMais = pessoa1Animais.length < 3;
    const pessoa2PodeReceberMais = pessoa2Animais.length < 3;

    // Regra 4: Se ambas podem adotar, vai para o abrigo
    if (info.pessoa1Pode && info.pessoa2Pode && pessoa1PodeReceberMais && pessoa2PodeReceberMais) {
      return 'abrigo';
    }

    // Verificar quem pode adotar considerando o limite
    if (info.pessoa1Pode && pessoa1PodeReceberMais) {
      return 'pessoa 1';
    }
    if (info.pessoa2Pode && pessoa2PodeReceberMais) {
      return 'pessoa 2';
    }

    return 'abrigo';
  }

  validarEntrada(animaisList, brinquedos1, brinquedos2) {
    // Validar animais
    for (const animal of animaisList) {
      if (!this.animais[animal]) {
        return { erro: 'Animal inválido' };
      }
    }

    // Verificar animais duplicados
    const animaisUnicos = new Set(animaisList);
    if (animaisUnicos.size !== animaisList.length) {
      return { erro: 'Animal inválido' };
    }

    // Validar brinquedos
    const todosBrinquedos = [...brinquedos1, ...brinquedos2];
    for (const brinquedo of todosBrinquedos) {
      if (!this.brinquedosValidos.includes(brinquedo)) {
        return { erro: 'Brinquedo inválido' };
      }
    }

    // Verificar brinquedos duplicados na mesma pessoa
    if (new Set(brinquedos1).size !== brinquedos1.length) {
      return { erro: 'Brinquedo inválido' };
    }
    if (new Set(brinquedos2).size !== brinquedos2.length) {
      return { erro: 'Brinquedo inválido' };
    }

    // REMOVIDO: Verificação de brinquedos duplicados entre pessoas
    // (Pessoas podem ter brinquedos em comum)

    return { erro: false };
  }

  determinarDestino(nomeAnimal, animal, brinquedos1, brinquedos2, todosAnimais, pessoa1Animais, pessoa2Animais) {
    // Esta função foi movida para determinarDestinoFinal
    // Mantida para compatibilidade, mas não deveria ser usada
    return this.determinarDestinoFinal({
      nome: nomeAnimal,
      animal: animal,
      pessoa1Pode: this.podeAdotar(nomeAnimal, animal, brinquedos1, todosAnimais),
      pessoa2Pode: this.podeAdotar(nomeAnimal, animal, brinquedos2, todosAnimais)
    }, pessoa1Animais, pessoa2Animais);
  }

  podeAdotar(nomeAnimal, animal, brinquedosPessoa, todosAnimais) {
    // Regra 6: Loco não se importa com ordem se tem companhia
    if (nomeAnimal === 'Loco') {
      // Se está sozinho, vai para abrigo independente dos brinquedos
      if (todosAnimais.length === 1) {
        return false;
      }
      // Se tem companhia, não se importa com ordem
      return animal.brinquedos.every(brinquedo => brinquedosPessoa.includes(brinquedo));
    }

    // Para outros animais, verificar ordem
    return this.temBrinquedosNaOrdem(animal.brinquedos, brinquedosPessoa);
  }

  temBrinquedosNaOrdem(brinquedosNecessarios, brinquedosPessoa) {
    let indicePessoa = 0;
   
    for (const brinquedoNecessario of brinquedosNecessarios) {
      // Procurar o brinquedo necessário a partir da posição atual
      let encontrado = false;
     
      for (let i = indicePessoa; i < brinquedosPessoa.length; i++) {
        if (brinquedosPessoa[i] === brinquedoNecessario) {
          indicePessoa = i + 1; // Próxima busca começa após este brinquedo
          encontrado = true;
          break;
        }
      }
     
      if (!encontrado) {
        return false;
      }
    }
   
    return true;
  }
}

export { AbrigoAnimais as AbrigoAnimais };
