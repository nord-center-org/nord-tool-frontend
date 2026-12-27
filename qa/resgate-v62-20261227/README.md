# Resgate NordGames — 27/12/2026

**Preservação; não é PR de integração, não mesclar esta branch.**

Os 16 arquivos `resgate-v62.bundle.part00` a `part15` são um Git bundle dividido, validado localmente com `git bundle verify`. Tamanho concatenado: 2.089.075 bytes; SHA-256: `15c56829f5f093c48f21e8aa8913c3dffd9bea95ace7ad03ed7206929db8a0e5`.

O bundle exige o commit já existente no Develop `f25f2d474d41f2f072af3b71982b6bb63f81d1ce` e contém dois checkpoints independentes, sem carregar 715 commits divergentes:

- `chore-games-v62-resgate-wilddraw` — `8fed2976dadf586ebc6c66ba5a7fe7e4bfe9b22e`, captura da v62 DOT/HEAD `91c9887ef109ecab60101d1d32cf78432c1bff46` e alterações de trabalho, 1369 arquivos no diff incluindo manifesto.
- `chore-games-v62-resgate-localhost` — `d1d8422bf161f2f42ba15111f7d34f40c62c3dc4`, captura do checkout local/arqueiros-hub `b77e45ccd0aaaba584117f18e1717d6b30f07db2`, 1340 arquivos no diff incluindo manifesto; Copa/Kart/demais jogos.

Os manifestos internos registram exclusões: mídias RN-01, escopo fora dos jogos e arquivo sinalizado por filtro de credencial. Os originais não foram alterados. Os checkpoints são de recuperação, não builds aceitos; o #435 continua a parte de integração revisável.

## Restaurar

Em clone do repo com Develop atualizado, obtenha os 16 arquivos deste diretório. Em Python, dentro deste diretório: `from pathlib import Path; Path("resgate-v62.bundle").write_bytes(b"".join(p.read_bytes() for p in sorted(Path(".").glob("resgate-v62.bundle.part*"))))`. Confira SHA-256 e execute `git bundle verify resgate-v62.bundle` e `git bundle list-heads resgate-v62.bundle`. Importe as duas refs em branches novas, sem reset ou sobrescrita de trabalho local. O arquivo é apenas para recuperação; a integração final deve ser subdividida em PRs pequenos, com testes, skill 1.1.0 e ordem SQL → backend → frontend → infra.
