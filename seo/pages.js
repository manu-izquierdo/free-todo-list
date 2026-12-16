// Textos de cada página de idioma (/es/, /en/, …) que solo usa el build: <head>, JSON-LD y la
// sección indexable bajo la app. El título sale de pageTitle en src/i18n/<lang>.json, que la
// app también pone en document.title, para que no haya dos versiones.
// Título: menos de 60 caracteres, palabra clave primero. Descripción: menos de 155.

export const LANG_CODES = ['es', 'en', 'zh', 'de', 'fr']
export const FALLBACK_LANG = 'en' // la raíz redirige aquí si el navegador no pide otro

export const PAGES = {
  es: {
    htmlLang: 'es',
    ogLocale: 'es_ES',
    name: 'Español',
    description:
      'Apunta tus tareas al momento: sin cuenta, sin anuncios y gratis. Listas, prioridades y 9 temas. Tus datos se quedan en tu navegador.',
    ogTitle: 'ToDo. · Lista de tareas gratis y sin registro',
    ogDescription: 'Tus tareas, en tu navegador. Sin cuentas ni anuncios. Cambia todo el estilo con un toque: Minimal, Neobrutal, Frost, Liquid Glass o Pixel.',
    ogImageAlt: 'La app ToDo. en los temas Minimal, Liquid Glass y Minimal oscuro',
    h1: 'Lista de tareas gratis y sin registro',
    intro: 'Abre la página y escribe. ToDo. es una lista de tareas online que no te pide correo, contraseña ni instalar nada.',
    perksTitle: 'Por qué usarla',
    perks: [
      ['Sin cuenta', 'Empiezas a apuntar en un segundo, sin formularios.'],
      ['Privada', 'Las tareas se guardan solo en tu navegador: no hay servidor que las lea.'],
      ['Listas y prioridades', 'Separa casa, trabajo o la compra, marca lo urgente y ordena arrastrando.'],
      ['9 temas', 'Minimal, Neobrutal, Frost, Liquid Glass y Pixel, en claro y oscuro.'],
    ],
    faqTitle: 'Preguntas frecuentes',
    faq: [
      ['¿Es gratis?', 'Sí, del todo: sin anuncios, sin versión de pago y con el código abierto en GitHub.'],
      ['¿Tengo que registrarme?', 'No. No hay cuentas: abres la página y ya puedes añadir tareas.'],
      ['¿Dónde se guardan mis tareas?', 'En el almacenamiento local de tu navegador. Nadie más las ve; si borras los datos del sitio, se borran, así que exporta una copia de vez en cuando.'],
      ['¿Funciona en el móvil?', 'Sí. Toca una tarea para editarla y mantenla pulsada para cambiarla de sitio.'],
      ['¿Puedo pasar mis tareas a otro dispositivo?', 'Sí: en Atajos, exporta los datos a un archivo y luego impórtalo en el otro navegador.'],
    ],
    langsLabel: 'También en:',
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    name: 'English',
    description:
      'Jot down your tasks right away: no account, no ads, free. Lists, priorities and 9 themes. Your data stays in your browser.',
    ogTitle: 'ToDo. · Free online to-do list, no sign-up',
    ogDescription: 'Your tasks, in your browser. No accounts, no ads. Change the whole look in one tap: Minimal, Neobrutal, Frost, Liquid Glass or Pixel.',
    ogImageAlt: 'The ToDo. app in the Minimal, Liquid Glass and Minimal dark themes',
    h1: 'Free online to-do list, no sign-up',
    intro: 'Open the page and start typing. ToDo. is an online to-do list that never asks for an email, a password or an install.',
    perksTitle: 'Why use it',
    perks: [
      ['No account', 'Start writing in a second, without any form.'],
      ['Private', 'Tasks are saved only in your browser: there is no server reading them.'],
      ['Lists and priorities', 'Keep home, work and shopping apart, flag what is urgent and drag to reorder.'],
      ['9 themes', 'Minimal, Neobrutal, Frost, Liquid Glass and Pixel, light and dark.'],
    ],
    faqTitle: 'FAQ',
    faq: [
      ['Is it free?', 'Yes, completely: no ads, no paid plan, and the code is open source on GitHub.'],
      ['Do I need to sign up?', 'No. There are no accounts: open the page and add your first task.'],
      ['Where are my tasks stored?', 'In your browser’s local storage. Nobody else can see them; clearing the site’s data deletes them, so export a backup now and then.'],
      ['Does it work on my phone?', 'Yes. Tap a task to edit it and press and hold to move it.'],
      ['Can I move my tasks to another device?', 'Yes: export your data to a file from Shortcuts, then import it in the other browser.'],
    ],
    langsLabel: 'Also in:',
  },
  zh: {
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    name: '中文',
    description: '立即记下待办事项：无需注册、没有广告、完全免费。支持多个清单、优先级和 9 种主题，数据只保存在你的浏览器中。',
    ogTitle: 'ToDo. · 免费在线待办清单，无需注册',
    ogDescription: '你的待办事项，只存在你的浏览器里。没有账号，没有广告。一键切换风格：Minimal、Neobrutal、Frost、Liquid Glass 或 Pixel。',
    ogImageAlt: 'ToDo. 应用的 Minimal、Liquid Glass 和 Minimal 深色主题',
    h1: '免费在线待办清单，无需注册',
    intro: '打开网页就能开始写。ToDo. 是一个在线待办事项清单，不需要邮箱、密码，也不用安装任何东西。',
    perksTitle: '为什么选择它',
    perks: [
      ['无需账号', '一秒开始记录，没有任何表单。'],
      ['保护隐私', '任务只保存在你的浏览器中，没有服务器读取。'],
      ['清单和优先级', '把家务、工作和购物分开，标记紧急事项，拖动即可排序。'],
      ['9 种主题', 'Minimal、Neobrutal、Frost、Liquid Glass 和 Pixel，均有浅色和深色。'],
    ],
    faqTitle: '常见问题',
    faq: [
      ['免费吗？', '完全免费：没有广告，没有付费版，代码在 GitHub 上开源。'],
      ['需要注册吗？', '不需要。这里没有账号，打开网页就能添加任务。'],
      ['我的任务保存在哪里？', '保存在浏览器的本地存储中，别人看不到。清除网站数据会删除它们，所以记得不时导出备份。'],
      ['手机上能用吗？', '可以。轻点任务即可编辑，长按即可拖动排序。'],
      ['能把任务转到另一台设备吗？', '可以：在快捷操作中把数据导出为文件，再在另一个浏览器中导入。'],
    ],
    langsLabel: '其他语言：',
  },
  de: {
    htmlLang: 'de',
    ogLocale: 'de_DE',
    name: 'Deutsch',
    description:
      'Aufgaben sofort notieren: ohne Konto, ohne Werbung, kostenlos. Listen, Prioritäten und 9 Designs. Deine Daten bleiben in deinem Browser.',
    ogTitle: 'ToDo. · To-Do-Liste online, kostenlos und ohne Anmeldung',
    ogDescription: 'Deine Aufgaben, in deinem Browser. Ohne Konto, ohne Werbung. Den ganzen Look mit einem Tipp ändern: Minimal, Neobrutal, Frost, Liquid Glass oder Pixel.',
    ogImageAlt: 'Die App ToDo. in den Designs Minimal, Liquid Glass und Minimal dunkel',
    h1: 'To-Do-Liste online, kostenlos und ohne Anmeldung',
    intro: 'Seite öffnen und lostippen. ToDo. ist eine Online-Aufgabenliste, die weder E-Mail noch Passwort noch Installation verlangt.',
    perksTitle: 'Warum ToDo.',
    perks: [
      ['Kein Konto', 'In einer Sekunde loslegen, ganz ohne Formular.'],
      ['Privat', 'Aufgaben werden nur in deinem Browser gespeichert: Kein Server liest mit.'],
      ['Listen und Prioritäten', 'Haushalt, Arbeit und Einkauf trennen, Dringendes markieren, per Ziehen sortieren.'],
      ['9 Designs', 'Minimal, Neobrutal, Frost, Liquid Glass und Pixel, hell und dunkel.'],
    ],
    faqTitle: 'Häufige Fragen',
    faq: [
      ['Ist es kostenlos?', 'Ja, komplett: keine Werbung, keine Bezahlversion, und der Code ist Open Source auf GitHub.'],
      ['Muss ich mich anmelden?', 'Nein. Es gibt keine Konten: Seite öffnen und die erste Aufgabe eintragen.'],
      ['Wo werden meine Aufgaben gespeichert?', 'Im lokalen Speicher deines Browsers. Niemand sonst sieht sie; wenn du die Websitedaten löschst, sind sie weg – exportiere also ab und zu eine Sicherung.'],
      ['Funktioniert es auf dem Handy?', 'Ja. Tippe eine Aufgabe an, um sie zu bearbeiten, und halte sie gedrückt, um sie zu verschieben.'],
      ['Kann ich meine Aufgaben auf ein anderes Gerät bringen?', 'Ja: Exportiere die Daten unter „Aktionen“ in eine Datei und importiere sie im anderen Browser.'],
    ],
    langsLabel: 'Auch auf:',
  },
  fr: {
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    name: 'Français',
    description:
      'Notez vos tâches tout de suite : sans compte, sans pub et gratuit. Listes, priorités et 9 thèmes. Vos données restent dans votre navigateur.',
    ogTitle: 'ToDo. · To-do list en ligne gratuite et sans inscription',
    ogDescription: 'Vos tâches, dans votre navigateur. Sans compte ni pub. Changez tout le style d’un geste : Minimal, Neobrutal, Frost, Liquid Glass ou Pixel.',
    ogImageAlt: 'L’app ToDo. avec les thèmes Minimal, Liquid Glass et Minimal sombre',
    h1: 'To-do list en ligne gratuite et sans inscription',
    intro: 'Ouvrez la page et écrivez. ToDo. est une liste de tâches en ligne qui ne demande ni e-mail, ni mot de passe, ni installation.',
    perksTitle: 'Pourquoi l’utiliser',
    perks: [
      ['Sans compte', 'Vous commencez en une seconde, sans formulaire.'],
      ['Privée', 'Les tâches restent uniquement dans votre navigateur : aucun serveur ne les lit.'],
      ['Listes et priorités', 'Séparez maison, travail et courses, signalez l’urgent et réordonnez en glissant.'],
      ['9 thèmes', 'Minimal, Neobrutal, Frost, Liquid Glass et Pixel, en clair et en sombre.'],
    ],
    faqTitle: 'Questions fréquentes',
    faq: [
      ['Est-ce gratuit ?', 'Oui, entièrement : pas de pub, pas de version payante, et le code est open source sur GitHub.'],
      ['Faut-il s’inscrire ?', 'Non. Il n’y a pas de compte : ouvrez la page et ajoutez votre première tâche.'],
      ['Où sont enregistrées mes tâches ?', 'Dans le stockage local de votre navigateur. Personne d’autre ne les voit ; effacer les données du site les supprime, alors exportez une sauvegarde de temps en temps.'],
      ['Ça marche sur mobile ?', 'Oui. Touchez une tâche pour la modifier et maintenez-la pour la déplacer.'],
      ['Puis-je transférer mes tâches sur un autre appareil ?', 'Oui : exportez vos données dans un fichier depuis les Raccourcis, puis importez-le dans l’autre navigateur.'],
    ],
    langsLabel: 'Aussi en\u00a0:',
  },
}
