type PreviousQuery = { queryKey: readonly unknown[] };
type Key = Record<string, unknown>;

const keepPreviousWhen =
  (isSame: (previous: Key) => boolean) =>
  <T>(previousData: T | undefined, previousQuery?: PreviousQuery): T | undefined => {
    const previous = previousQuery?.queryKey[1] as Key | undefined;

    return previous && isSame(previous) ? previousData : undefined;
  };

/**
 * `placeholderData` que mantém os números na tela enquanto os novos chegam, só quando o assunto é o
 * mesmo. `subject` são os campos da chave que dizem de quem são os dados (site, tipo da lista,
 * moeda): se um deles muda, a tela volta ao skeleton.
 */
export const keepPreviousOf = (subject: Key) =>
  keepPreviousWhen(previous =>
    Object.entries(subject).every(([field, value]) => previous[field] === value),
  );

/** O contrário: mantém só quando nada mudou na chave além de `field`. */
export const keepPreviousExcept = (key: Key, field: string) =>
  keepPreviousWhen(previous =>
    Object.keys({ ...previous, ...key }).every(
      name => name === field || previous[name] === key[name],
    ),
  );
