// Onglet Accueil : rend directement l'ecran d'accueil.
//
// Auparavant cette route etait un <Redirect> et l'appui sur l'onglet etait
// intercepte dans le layout pour appeler router.back(), ce qui depilait tout
// le groupe (tabs) de la Stack parente pendant le traitement de l'appui.
// Sous Fabric cette course faisait planter l'app :
//   addViewAt: failed to insert view [x] into parent [y]
//   Caused by: The specified child already has a parent.
export { default } from '../screens/HomeScreens';
