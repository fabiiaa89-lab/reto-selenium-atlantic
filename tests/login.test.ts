import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';

async function runLoginTest(): Promise<void> {
  const homePage = new HomePage();
  const loginPage = new LoginPage(homePage.getDriver());

  try {
    await homePage.open();
    await homePage.clickIniciarSesionHeader();
    await loginPage.login('Testcalimaco34', 'Testcalimaco34');
    await homePage.getDriver().sleep(4000);
    console.log('Prueba de login ejecutada correctamente.');
  } finally {
    await loginPage.closeBrowser();
  }
}

runLoginTest();
