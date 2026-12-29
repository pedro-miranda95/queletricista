// Erro cuja mensagem pode ser mostrada a quem usa a app.
export class Erro extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}
