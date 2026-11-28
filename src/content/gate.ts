/**
 * PERSOONLIJKE CONTENT — de toegangspoort (Sinterklaasavond) vóór het startmenu.
 *
 * Het wachtwoord staat hier NIET als tekst, alleen als SHA-256-hash van het woord
 * in kleine letters. Ander wachtwoord? Bereken de hash, bijv. in PowerShell:
 *   [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash(
 *     [Text.Encoding]::UTF8.GetBytes("nieuwwoord"))).Replace("-","").ToLower()
 */
export const PASSWORD_HASH = "3f50eb865b11fbb6820bd03333379f454790ef75e7bb9105e43c7a51a49d13e0";

export const gateTexts = {
  kicker: "5 december · Pakjesavond",
  title: "Wie klopt daar?",
  intro: "Sinterklaas zet de deur pas open voor wie het geheime woord kent.",
  label: "Het geheime woord",
  placeholder: "Fluister het hier…",
  submit: "Doe open!",
  wrong: [
    "Dat is niet het geheime woord. Sinterklaas fronst zijn wenkbrauwen.",
    "Mis! Zelfs het paard op het dak schudt zijn hoofd.",
    "Piet noteert het in het Grote Boek… probeer het nog eens.",
  ],
  success: "Kom binnen, Minou!",
} as const;
