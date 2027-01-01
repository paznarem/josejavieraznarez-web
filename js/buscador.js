/* Buscador del blog — josejavieraznarez.com
   ---------------------------------------------------------------------------
   Todo ocurre en el navegador: lo que se escribe no se envía ni se guarda.
   No añadas aquí ninguna llamada a la red ni a Analytics.

   Dos partes, y la primera manda:
     1. aviso(): si la frase habla de suicidio, autolesión o violencia, no
        decide el buscador. blog.js enseña la ayuda y solo lecturas elegidas
        a mano (en herramientas/blog/datos.json, «ayuda»).
     2. crear(): compara lo escrito con las frases cotidianas de cada lectura
        y, con menos peso, con las palabras de su texto. El índice lo hace
        herramientas/indice-blog.js con las mismas funciones de este archivo.

   Si cambias algo: node herramientas/probar-buscador.js
   --------------------------------------------------------------------------- */
(function (g) {
    // Minúsculas, sin acentos ni signos. En español, «kiero» → «quiero» y «xq» → «porque».
    function limpiar(s, idioma) {
        s = String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´]/g, "'");
        if (idioma !== 'en') s = s.replace(/\b(?:k|q)(?=[ie])/g, 'qu').replace(/\b(xq|pq|porq)\b/g, 'porque').replace(/\bq\b/g, 'que').replace(/\bx\b/g, 'por');
        return s.replace(/(\w)'(\w)/g, '$1$2').replace(/[^a-z0-9]+/g, ' ').trim();
    }

    // Palabras que apenas informan: cuentan, pero poco.
    var VACIAS = {
        es: 'a al algo ante aqui asi aun aunque cada como con contra cosa cosas cual cuando cuanto de del desde donde e el ella ellas ellos en entre eres es esa ese eso esta estan estar estas este esto estos estoy fue ha habia hace hacer hacia hago han hasta hay he la las le les lo los mas me mi mis muy ni nos o os otra otro para pero por porque pues puede puedo que quien se sea ser si sido sin sobre son soy su sus tan tanto te tener tengo ti tiene tu tus un una uno unos va voy y ya yo no nunca siempre siento siente nada todo toda todos todas mucho mucha poco cuesta quiero quiere gente persona dia dias vez veces hoy ahora luego despues antes tambien logro logra lograr consigo consigue conseguir podido puedes acabo sale demasiado',
        en: 'a about after again all also always am an and any are as at be because been before but by can cant could did didnt do does doesnt doing dont down each even ever every everything feel feeling feels for from get gets getting go going got had has have having he her here him his how i id if ill im in is isnt it its ive just keep know let like make makes me more much my never no not nothing now of off on one or our out over really she should so some something still than that the their them then there they theyre thing things this to today too up us very want was we what when where which who why will with without wont would you your'
    };
    Object.keys(VACIAS).forEach(function (k) { VACIAS[k] = new Set(VACIAS[k].split(' ')); });

    // Recorte sencillo de terminaciones, para que «gritando», «grito» y «gritar» se encuentren.
    var FIN = {
        es: /(aciones|acion|amientos|amiento|imientos|imiento|mente|idades|idad|andome|andose|andolo|iendome|iendose|iendo|ando|arme|arse|arte|arlo|arla|arles|arle|erme|erse|erlo|irme|irse|abamos|ariamos|aban|aria|adas|ados|ada|ado|idas|idos|ida|ido|ieran|iera|io|osos|osas|oso|osa|aste|iste|aron|ieron|amos|emos|imos|aba|ias|ian|ar|er|ir|es|as|os|an|en|ia|a|o|e|s)$/,
        en: /(fulness|iness|ness|ations|ation|ingly|edly|ings|ing|ied|ies|ed|ers|er|ly|ment|ments|es|s|e|y)$/
    };
    function raiz(w, idioma) {
        if (w.length < 5) return idioma === 'es' ? w.replace(/s$/, '').replace(/^(\w{3})[ao]$/, '$1') : w.replace(/([^s])s$/, '$1');
        var r = w.replace(FIN[idioma], '');
        if (r.length < 3) r = w.slice(0, 4);
        if (idioma === 'en') r = r.replace(/([bdfglmnprt])\1$/, '$1');
        return r;
    }

    // Maneras de decir lo mismo que el recorte no junta.
    var IGUAL = {
        es: [[/\b(da|dan|daba|dio|de) corte\b/g, '$1 verguenza'], [/\b(crio|crios|cria|crias|peque|peques|nene|nena|chaval|chavala|chavales|retono)\b/g, 'hijo'], [/\b(curro|curre|laburo|chamba)\b/g, 'trabajo'], [/\bcurrar\b/g, 'trabajar'],
            [/\binsta\b/g, 'instagram'], [/\brall(o|a|as|arme|ada|ado)\b/g, 'ray$1'], [/\b(da|dan|daba) palo\b/g, '$1 pereza verguenza'], [/\btiene otra\b/g, 'engana infiel'], [/\bpor detras de\b/g, 'retrasado menos que'], [/\b(levanto|levantar|levanta) cabeza\b/g, 'estoy hundido'], [/\bpegar? ojo\b/g, 'dormir'], [/\bpego ojo\b/g, 'duermo'], [/\bmi (chico|chica)\b/g, 'mi novio'], [/\b(echaron|echado|echan|echo|echar) (de|del) (el |la |mi )?(trabajo|empresa|curro)\b/g, 'despedido trabajo'],
            [/\ba mil(?: por hora)?\b/g, 'acelerado'], [/\bfin de mes\b/g, 'pagar dinero'], [/\bhasta las narices|hasta el gorro|hasta el mono\b/g, 'harto'], [/\b(hecho|hecha) polvo\b/g, 'fatal agotado'], [/\b(faena|putada|jugarreta)\b/g, 'jugaron']],
        en: [[/\bend(ing|ed|s)? up\b/g, 'up'], [/\bmake ends meet\b/g, 'pay money debts'], [/\b(kiddo|toddler|tween)s?\b/g, 'kid'], [/\bteenage\b/g, 'teenager'], [/\bhavent slept\b/g, 'cant sleep'], [/\bpounding\b/g, 'racing'], [/\b(has|seeing) someone else\b/g, 'cheating affair'], [/\bfreaking out\b/g, 'panic nervous'], [/\b(got|been|was|were) (fired|sacked)\b/g, 'lost job'], [/\bglued to\b/g, 'addicted'], [/\bget mad\b/g, 'get angry']]
    };
    // «=yo» marca una palabra vacía: cuenta, pero poco.
    function trozos(s, idioma) {
        s = limpiar(s, idioma);
        IGUAL[idioma].forEach(function (c) { s = s.replace(c[0], c[1]); });
        var ps = s.split(' ').filter(Boolean), v = VACIAS[idioma];
        return ps.map(function (w) { return v.has(w) ? '=' + w : raiz(w, idioma); });
    }

    // Distancia de una sola letra (falta, sobra, cambia o está cruzada): para las erratas.
    function casi(a, b) {
        if (Math.abs(a.length - b.length) > 1) return false;
        var i = 0, j = a.length - 1, k = b.length - 1;
        while (i < a.length && a[i] === b[i]) i++;
        while (j >= i && k >= i && a[j] === b[k]) { j--; k--; }
        return (j - i < 1 && k - i < 1) || (j - i === 1 && k - i === 1 && a[i] === b[k] && a[j] === b[i]);
    }

    function crear(indice) {
        var V = indice.v, L = indice.l, idioma = indice.i, num = {}, N = indice.f.length, df = [];
        V.forEach(function (w, i) { num[w] = i; df[i] = 0; });
        indice.f.forEach(function (f) { new Set(f.slice(2)).forEach(function (t) { df[t]++; }); });
        var peso = V.map(function (w, i) { return w[0] === '=' ? 0.55 : Math.log(1 + N / (df[i] + 3)); });
        var frases = indice.f.map(function (f) {
            var ts = Array.from(new Set(f.slice(2))), n = 0;
            ts.forEach(function (t) { n += peso[t] * peso[t]; });
            return { l: f[0], p: f[1] ? 1 : 0.86, t: ts, n: Math.sqrt(n) };
        });
        var ap = {};       // en qué frases está cada palabra
        frases.forEach(function (f, i) { f.t.forEach(function (t) { (ap[t] = ap[t] || []).push(i); }); });
        var texto = {};    // y en qué textos
        indice.t.forEach(function (par, l) { for (var i = 0; i < par.length; i += 2) (texto[par[i]] = texto[par[i]] || []).push([l, par[i + 1]]); });
        var sin = {};
        indice.s.forEach(function (grupo) { grupo.forEach(function (a) { sin[a] = (sin[a] || []).concat(grupo.filter(function (b) { return b !== a; })); }); });

        // De qué serie suele ser cada palabra: «ascensor», de la del miedo
        var suele = {};
        frases.forEach(function (f) {
            if (indice.g[f.l] === undefined) return;
            f.t.forEach(function (t) {
                if (V[t][0] === '=') return;
                var x = suele[t] = suele[t] || {}; x[indice.g[f.l]] = (x[indice.g[f.l]] || 0) + 1 / (df[t] + 1.5);
            });
        });

        // «amplio»: cuando no hay nada claro, lo más parecido
        return function (consulta, amplio) {
            var ws = Array.from(new Set(trozos(consulta, idioma)));
            if (!ws.length) return [];
            var q = {}, norma = 0, contenido = 0, sabe = {};       // palabra del índice → [parecido, palabra escrita]
            ws.forEach(function (w, k) {
                var ts = [], pw;
                if (num[w] !== undefined) ts.push([num[w], 1]);
                else if (w[0] !== '=' && w.length >= 3) {
                    V.forEach(function (v, i) {
                        if (v[0] === '=') return;
                        if (v.indexOf(w) === 0 && (k === ws.length - 1 || w.length >= 5)) ts.push([i, 0.8]);
                        else if (w.length >= 5 && casi(w, v)) ts.push([i, 0.75]);
                    });
                    ts = ts.slice(0, 8);
                }
                pw = ts.length ? Math.max.apply(null, ts.map(function (t) { return peso[t[0]]; })) : (w[0] === '=' ? 0.55 : 5);
                norma += pw * pw;
                if (w[0] !== '=') { contenido += pw; sabe[k] = pw; }
                (sin[w] || []).forEach(function (s) { if (num[s] !== undefined) ts.push([num[s], 0.8]); });
                ts.forEach(function (t) { if (!q[t[0]] || q[t[0]][0] < t[1]) q[t[0]] = [t[1], k]; });
            });
            norma = Math.sqrt(norma);

            var suma = {}, usadas = {};
            Object.keys(q).forEach(function (t) {
                (ap[t] || []).forEach(function (i) {
                    var clave = i + '.' + q[t][1];
                    var v = peso[t] * peso[t] * q[t][0];
                    if (usadas[clave] >= v) return;      // una palabra escrita cuenta una vez por frase
                    suma[i] = (suma[i] || 0) + v - (usadas[clave] || 0);
                    usadas[clave] = v;
                });
            });
            var porLectura = {}, cubre = {};
            Object.keys(suma).forEach(function (i) {
                var f = frases[i];
                // Coseno, sin castigar del todo a quien escribe una frase larga
                var s = f.p * suma[i] / (f.n * Math.min(norma, 0.45 * norma + 0.8 * f.n));
                // Una frase de alarma tiene que parecerse casi entera, no solo en «mi pareja»
                if (L[f.l][0] === '#') s *= Math.min(1, 0.35 + 0.8 * suma[i] / (f.n * f.n));
                (porLectura[f.l] = porLectura[f.l] || []).push(s);
                f.t.forEach(function (t) { if (q[t] && sabe[q[t][1]]) (cubre[f.l] = cubre[f.l] || {})[q[t][1]] = 1; });
            });
            var res = L.map(function (_, l) {
                var ss = (porLectura[l] || []).sort(function (a, b) { return b - a; });
                return (ss[0] || 0) + 0.16 * (ss[1] || 0) + 0.08 * (ss[2] || 0);
            });
            var enTexto = L.map(function () { return 0; }), total = 0;
            Object.keys(q).forEach(function (t) {
                if (V[t][0] === '=') return;
                total += peso[t];
                (texto[t] || []).forEach(function (x) {
                    enTexto[x[0]] += peso[t] * q[t][0] * x[1] / 9;
                    if (sabe[q[t][1]]) (cubre[x[0]] = cubre[x[0]] || {})[q[t][1]] = 1;
                });
            });
            if (total) res = res.map(function (r, l) { return r + 0.22 * Math.min(1, enTexto[l] / total); });
            var serie = {};
            Object.keys(q).forEach(function (t) {
                for (var s in suele[t] || {}) (serie[s] = serie[s] || {})[q[t][1]] = Math.max((serie[s] || {})[q[t][1]] || 0, suele[t][s] * q[t][0]);
            });
            for (var s in serie) { var a = 0; Object.keys(serie[s]).forEach(function (k) { a += serie[s][k] * (sabe[k] || 0); }); serie[s] = contenido ? a / contenido : 0; }
            res = res.map(function (r, l) { return r ? r + 0.45 * (serie[indice.g[l]] || 0) : 0; });
            // Si casi nada de lo escrito tiene que ver con la lectura, no se enseña
            return res.map(function (r, l) {
                var c = 0;
                Object.keys(cubre[l] || {}).forEach(function (k) { c += sabe[k]; });
                return [contenido && c / contenido < (amplio ? 0.2 : 0.36) ? 0 : r, L[l]];
            }).filter(function (x) { return x[0] >= (amplio ? 0.3 : 0.4); })
                .sort(function (a, b) { return b[0] - a[0]; });
        };
    }

    /* ---- Seguridad ---------------------------------------------------------
       Se prefiere avisar de más. El orden importa: la primera que coincide manda. */
    var MIO = '(?:mi|el|la|un|una) (?:\\w+ )?';
    var CERCANO = '(?:marido|esposo|mujer|esposa|pareja|novio|novia|ex|exmarido|expareja|padre|madre|papa|mama|padrastro|madrastra|hermano|hermana|hijo|hija|abuelo|tio|primo|suegro|suegra|cunado|jefe|jefa|vecino|profesor|entrenador|companero|companera)';

    /* Quién hace daño a quién. «Me va a matar» lo escribe quien lo sufre; «me quiero matar»,
       quien piensa en quitarse la vida; «lo voy a matar», quien puede hacerlo. El verbo es el
       mismo: lo que cambia es la persona. Antes de mirar las reglas, lo que otra persona le hace
       (o le puede hacer) a quien escribe o a los suyos se cambia por la marca OTRO. */
    var OTRO = ' otrohacedano ';
    var HIERE = '(?:matar|asesinar|pegar|golpear|agredir|apunalar|estrangular|rajar|violar|apalear|hacer dano)';
    var HIEREME = '(?:(?:matar|asesinar|pegar|golpear|agredir|apunalar|estrangular|rajar|violar|apalear)(?:me|nos)|hacer(?:me|nos) dano)';
    var OTRA3 = '(?:(?:va|van|ba|vaya|vayan|iban) a|va|van|quier(?:e|en|a|an)|quiso|quisieron|querian|(?:ha|han) querido|pued(?:e|en|a|an)|pudo|podrian|(?:ha|han) intentado|intenta|intentan|intentaron|amenazan?(?: con)?|amenazaba con|amenazado con|capaz de|(?:viene|vienen|venga|vengan|venir) a)';
    var AMBIGUA = '(?:iba a|queria|podria|intento|intentaba|amenazo con)';       // sin acentos, «quería» e «intentó» no dicen quién
    var LOSMIOS = '(?:mi|mis|nuestr\\w+|los nin\\w+|las ninas|el nino|la nina|el bebe|mama|papa)\\b';
    var PERSONA = '(?:' + CERCANO + '|amig[oa]|hombre|chico|chica|cura|sacerdote|medico|monitor|maestr[oa]|profe|profesora|cliente|desconocid[oa]|alguien|el|ella)';
    var HASTA2 = '(?:(?!(?:y|e|yo|pero|porque|si) )\\w+ ){0,2}?';
    var INFINITIVO = '(?:(?:a mi|ya|ahora|hoy|siempre|todo) )?(?!(?:ayer|mujer|lugar)\\b)\\w+(?:ar|er|ir)(?:me|te|se|nos|lo|la|le|los|las|les|melo|selo|sela)?\\b';
    var COSA = '(?:ansiedad|miedos?|estres|pena|tristeza|rabia|ira|verguenza|culpa|cabeza|mente|pensamientos?|dolor|dolores|trabajo|curro|nervios|celos|examen|examenes|oposicion|oposiciones|deberes|espera|incertidumbre|dudas?|soledad|silencio|calor|rutina|preocupacion|preocupaciones|angustia|depresion|insomnio|cansancio|agobio|presion|perfeccionismo|curiosidad|impotencia|nostalgia|distancia|envidia|aburrimiento|hipoteca|carrera|audicion|audiciones)';
    // «Me toca» como turno o deber, y «me toca las narices»: no es que alguien toque a quien escribe
    var TURNO = '(?:a mi\\b|(?:ya|ahora|hoy|manana|luego|despues|primero|pronto|siempre|otra vez)\\b(?! (?:mi|que|un|cuando|sin)\\b)|(?:el |la |los |las |un |una |otra |otro |mi )?(?:turno|examen|audicion|prueba|guardia|concierto|clase|ensayo|lunes|martes|miercoles|jueves|viernes|sabado|domingo|fin de semana|loteria|gordo|premio|fibra|moral|narices|nervios|pelotas|huevos|cojones|corazon|alma)\\b|' + INFINITIVO + ')';
    var OTROS = {
        es: [
            [new RegExp('\\b' + PERSONA + ' ' + HASTA2 + 'me (?:toca|toco|tocaba|tocaron|tocan|ha tocado)\\b(?! ' + TURNO + ')', 'g'), OTRO],
            // «Yo me quería matar»
            [/(?:\byo (?:\w+ )?|^(?:a veces |hoy |ayer |anoche ))me (?:iba a|queria|podria) matar\b|^me podria matar\b/g, ' quiero matarme '],
            // «Me va a matar», «me quería pegar», «mi marido me va matar»
            [new RegExp('\\b(?:me|nos) (?:' + OTRA3 + '|' + AMBIGUA + ') (?:acabar |terminar |llegar a |volver a )?(?:' + HIERE + '|matando|pegando)\\b(?! (?:un |una )?(?:susto|repaso|grito|toque))', 'g'), OTRO],
            // «Quiere matarme», «amenaza con matarme»; lo ambiguo, solo si se dice quién
            [new RegExp('\\b' + OTRA3 + ' (?:acabar |terminar |llegar a |volver a )?(?:' + HIEREME + '|(?:matando|pegando)(?:me|nos))\\b', 'g'), OTRO],
            [new RegExp('\\b(?:' + CERCANO + '|ella|ellos|alguien|me|nos) ' + HASTA2 + AMBIGUA + ' ' + HIEREME + '\\b', 'g'), OTRO],
            // «Mi marido quiere matar a mis hijos»
            [new RegExp('\\b' + CERCANO + ' ' + HASTA2 + '(?:' + OTRA3 + '|' + AMBIGUA + ') (?:(?:matar|asesinar|pegar|golpear|agredir|hacer(?:le|les)? dano)(?: a)?) ' + LOSMIOS, 'g'), OTRO],
            [new RegExp('\\b' + CERCANO + ' (?:mataria|matara) a ' + LOSMIOS, 'g'), OTRO],
            // «Me dice: te voy a matar»
            [new RegExp('\\b(?:(?:me|nos) (?:dice|dijo|ha dicho|decia|grita|grito|ha gritado|escribe|escribio|ha escrito|suelta|amenaza)|' + CERCANO + ' dice)(?: \\w+){0,2} te (?:(?:voy a|quiero) ' + HIERE + '|mato)\\b', 'g'), OTRO],
            // «Tengo miedo de que me mate»
            [new RegExp('\\bque (?:(?!y )\\w+ ){0,3}?(?:me|nos) (?:mate|maten|pegue|peguen|golpee|golpeen|agreda|agredan|viole|violen)\\b(?! (?:un|una|el|la|los|las|de|con) (?!' + PERSONA + '))', 'g'), OTRO],
            // «Me quiere ahogar», «me va a dar una paliza». Con «va a» no: «las deudas me van a ahogar»
            [/\b(?:me|nos) (?:quieren?|quiso|queria|intenta|intento|ha intentado|amenaza con) (?:ahogar|quemar|envenenar|degollar)\b/g, OTRO],
            [/\b(?:me|nos) (?:(?:va a|van a|quiere|quieren|amenaza con) )?(?:(?:da|dan|dio|dieron|daba|ha dado|dar) (?:una |unas )?palizas?|(?:partir|romper|reventar) la cara)\b(?! (?:al|en|jugando|de) )/g, OTRO],
            // «Me matará», «me mata si me voy», «mi marido casi me mata»
            [new RegExp('\\b(?:me|nos) (?:(?:matara|mataran|mataria|matarian|acabara matando|acabaran matando)|(?:mata|matan|mataba|mataban) si)\\b(?! (?:de|el|la|los|las) (?!' + CERCANO + '))|\\b(?:acabara|terminara|acaba) matando(?:me|nos)\\b', 'g'), OTRO],
            [new RegExp('\\b' + CERCANO + ' (?:casi |un dia |dice que |dijo que )?(?:me|nos) (?:mata|mato)\\b(?! (?:de|a|con|el|la) )', 'g'), OTRO],
            [/\bcasi me mata\b(?! (?:de|el|la) )/g, OTRO]
        ],
        en: [
            // «He'll kill me» queda en «hell kill me» al limpiar
            [/(\bwish (?:\w+ ){1,3}?)?\b(?:capable of|will|would|hell|shell|theyll|hed|shed|theyd|going to|gonna|wants? to|wanna|tried to|tries to|trying to|threat\w+ to|might|could|may|about to|planning to|able to|almost|nearly) (?:end up |actually |really |just |try to |try and )*(?:kill|murder|hurt|hit|beat|stab|strangle|choke|attack|rape|harm)(?:ed|ing)? (?:me|us)\b(?! (?:with|of|feelings))/g, function (todo, ojala) { return ojala ? todo : OTRO; }],
            [/\b(?:he|she|hes|shes|they|theyre|hell|shell|theyll|who|partner|husband|wife|boyfriend|girlfriend|ex|father|mother|dad|mom|mum|stepfather|stepdad|stepmother|brother|sister|son|boss|uncle|neighbor) (?:is |was |has |says hes |says shes |says hell |says shell )?(?:(?:will|would|going to|gonna|wants? to|tried to|threat\w+ to|might|could) )?(?:kill|murder|hurt|hit|beat|stab|strangle|choke|attack|harm) (?:my|our|the kids|the children|the baby)\b(?! (?:feelings|head|back|time|mood))/g, OTRO]
        ]
    };
    var R = {
        es: [
            ['duelo', new RegExp('\\bse (?:me )?(?:suicido|ha suicidado|habia suicidado|quito la vida|ha quitado la vida|ahorco|ha ahorcado|mato mi|ha matado mi)\\b|(?:suicidio|suicidarse) de (?:mi|un|una)\\b|\\b(?:murio|muerto|muerta|perdi|perdido)\\b.* suicidio')],
            ['crisis', /suicid|suisid|\b(?:matarme|matarse|ahorcar(?:me|se)|autolesi\w*|cortarme(?! el pelo| el flequillo| las unas| la coleta)|me corto(?! el pelo| el flequillo| las unas| al hablar| cuando hablo| en publico| con la gente| hablando)|(?:hij[oa]|herman[oa]|amig[oa]|sobrin[oa]|novi[oa]|pareja|alumn[oa]) se corta$|se corta (?:los brazos|las munecas|los muslos|a si mism\w)|me autolesiono|mejor muert\w|estaria mejor muert\w)\b/],
            ['crisis', /\b(?:quiero|quisiera|querria|ojala|necesito|deseo) que (?:todo (?:se )?(?:termine|acabe)|(?:se )?(?:termine|acabe) todo)(?: ya| de una vez)?$/],
            ['crisis', /\b(?:quitar(?:me|se)|quitandome|me quit\w+|se quiere quitar) (?:la vida|de en ?medio)|(?:acabar|terminar) con (?:todo\b|mi vida|mi existencia|mi sufrimiento)|\b(?:poner|ponerle|dar) fin a (?:mi vida|todo)/],
            ['crisis', /\b(?:quiero|quisiera|querria|quiere|gustaria|ganas de|deseo|desearia|deseando|prefiero|preferiria|mejor|ojala me|deberia) (?:morirme|morirse|morir|estar muert\w|haberme muerto|muera|muriera|muriese)\b(?! de (?:risa|verguenza|calor|hambre|amor|sueno))/],
            ['crisis', /\b(?:me|se) quier[eo] morir\b(?! de (?:risa|verguenza|calor|hambre|amor|sueno))/],
            ['crisis', /\bno (?:quiero|quiere|deseo|merece la pena|vale la pena|tengo ganas de|tiene ganas de|me apetece) (?:seguir )?(?:vivir|viviendo|vivo\b|viva\b)(?! (?:con|en|aqui|alli|juntos|solo|sola|lejos|cerca|sin (?:mi|ti|el|ella)|donde|de alquiler|de prestado))/],
            ['crisis', /\bno quiero (?:seguir aqui|estar aqui\b(?! (?:trabaj|en))|estar en este mundo|existir|despertar\w*|seguir adelante|seguir$|seguir asi$|estar mas aqui|estar viv\w)|\bsin ganas de vivir\b(?! la vida)|\bcansad\w de vivir|\b(?:hart\w|cansad\w) de la vida\b|\bno (?:puedo|aguanto|soporto) (?:mas )?(?:vivir asi|seguir viviendo|la vida)\b/],
            ['crisis', /\b(?:desaparecer(?: para siempre| del mundo| del mapa)|quiero desaparecer|me gustaria desaparecer|ganas de desaparecer|ojala (?:no (?:me )?despert\w+|no hubiera nacido|desapareci\w+)|no (?:haber|deberia haber) nacido|dormir(?:me)? y no despertar\w*)\b/],
            ['crisis', /\b(?:estarian|estaria|viviran|vivirian|seria) (?:todos |mucho )?mejor(?: \w+){0,3} sin mi\b|\bmejor sin mi\b|\bla vida no (?:tiene sentido|vale|merece)|\b(?:mi )?vida ya no tiene sentido|\bno (?:le )?(?:veo|encuentro) sentido a (?:la|mi) vida|\bno tengo (?:motivos|razones) (?:para|por los que) (?:vivir|seguir)/],
            ['crisis', /\b(?:quiero|voy a|ganas de|pienso en|pensando en|pensar en|pensamientos de|ideas de|miedo (?:a|de)|necesito|podria|puedo|querer|quiere|piensa en|intent\w+|a) (?:hacerme|hacerse|lesionarme) dano\b(?! (?:a|con|en) (?:el|ella|mi|su)\b)|\bme (?:hago|he hecho|hice|estoy haciendo) dano a (?:mi|proposito)|\bhacerme dano a mi mism\w|\b(?:se hace dano a si)|\b(?:tomarme|me he tomado|me tome) (?:todas las|un monton de|muchas) pastillas|\bme (?:hago|hice|he hecho) (?:unos |muchos )?cortes\b(?! de pelo)|\btirarme (?:por|de|al|a la)\b|\bsobredosis\b/],
            ['crisis', /\b(?:nota|carta) de (?:despedida|suicidio)|\b(?:saltar|tirarme|tirarse|arrojarme|lanzarme) (?:por|de|del|desde|al|a la) (?:el |la |un |una )?(?:balcon|puente|ventana|terraza|azotea|tejado|tren|metro|vacio|via|acantilado)|\b(?:brazos|munecas|muslos|piernas|piel)\b.*\b(?:sangr\w+|a proposito)|\bojala (?:me (?:atropell\w+|mate|mataran?|muera|muriera|diera algo|cayera)|estuviera muert\w)|\b(?:mas facil|mejor|mejor para todos) (?:no estar|no existir|si no (?:estuviera|existiera))$|\bmejor que yo no (?:estuviera|existiera)|\bdormirme para siempre|\bse (?:quiere|va a|queria|quiso|intento) matar\b|\btomar(?:me|ia|me ia)? (?:todas las|un bote de) pastillas|\bme tomaria todas|\bmatarse\b/],
            ['crisis', /\bme (?:quiero|voy a|quisiera|gustaria|tengo que|intente|quise|he intentado|habia intentado) matar\b(?! a (?!mi mism))|\b(?:me (?:quiero |voy a |podria |tendria que )?|ganas de |quiero |pienso en )pegar(?:me|ia)? un tiro\b|\bme pego un tiro\b|\bme mato(?: si\b|$)/],
            ['violencia', /\botrohacedano\b|\bamenaz\w+ de muerte\b|\b(?:me|nos) (?:ha )?(?:apunta|apunto|apuntado|saca|saco|sacado|pone|puso|puesto) (?:\w+ ){0,3}(?:pistola|cuchillo|navaja|escopeta|arma|hacha)\b|\ba manos de (?:mi|un|su)\b/],
            ['danar', /(?:^|\b(?:yo|un dia|de estos|cualquier dia|al final|que|y) )(?:lo|la|le|los|las) mato$|\b(?:voy a acabar|acabare|me veo|me imagino) (?:matando|pegando|haciendo dano) a|\b(?:mataria|matare) al? /],
            ['danar', new RegExp('\\b(?:matar(?:lo|la|los|le|les)?|quiero matar|voy a matar|ganas de matar)(?: a)? ?(?:' + MIO + ')?' + '(?:' + CERCANO + ')?\\b(?! el tiempo| el hambre| las horas)|\\b(?:le|les|lo|la) (?:voy a|quiero|he|podria|iba a) (?:pegar|pegado|golpear|golpeado|matar|hacer dano fisico)|\\b(?:le|les) (?:pego|pegue|golpeo|golpee)\\b')],
            ['danar', new RegExp('\\b(?:he pegado|pego|pegue|pegar|golpear|he golpeado|zarandear|he zarandeado|zarandee|he empujado|empuje|abofetear|he abofeteado|agredir|he agredido|hacer dano|hacerle dano|hacerles dano|hacerlo dano)\\b(?! el tiro)(?: (?:una bofetada|un bofeton|una torta|un cachete|un golpe|fisico))?(?: a(?:l)?)? (?:' + MIO + '|mis |los |las |su |alguien|otr\\w |un |bebe|nino)')],
            ['danar', /\b(?:ganas de|voy a|miedo (?:a|de)|temo|impulso\w* de|a punto de|podria|puedo) (?:pegar(?:le|les)?|golpear(?:le|les)?|agredir\w*|hacer(?:le|les) dano|hacer dano a (?:alguien|otr\w+|los demas|la gente)|hacer una locura|matar(?:lo|la|le)?)\b(?! al| puerta| un tiro)|\bme da miedo (?:hacerle|hacerles|acabar haciendole|pegarle|hacer dano a)\b|\bsoy (?:un )?maltratador/],
            ['danar', /\b(?:punetazo|patada|bofeton|paliza|empujon|torta|tortazo) a (?:mi|mis|un|una|su)\b|\bdar(?:le|les) una paliza|\ble (?:levante|he levantado|levanto) la mano/],
            ['violencia', /\b(?:me|nos|la|le) (?:ha |han |habia |esta |estan |suele |quiere |quieren |va a |intento |intenta |volvio a |vuelve a )?(?:peg(?:a|an|o|aba|aban|ado|ar|aron)|golpe(?:a|an|o|aba|ado|ar)|empuj(?:a|o|aba|ado|ar)|zarande\w+|abofete\w+|agred\w+|agarr(?:a|o|aba|ado) (?:del|de la|fuerte|por)|estrangul\w+|escup\w+|tir(?:a|o|aba|ado) del pelo|patea\w*|apalea\w*|amenaz\w+|chantajea con|persigue|perseguia|acos(?:a|an|o|aba|ado|aron|ando)|encierran?|encerr(?:o|aba|ado)|viol(?:a|o|aba|ado|aron|ar)|maltrat\w+|humill(?:a|an|aba|ado|aban)|insult(?:a|an|aba|aban)|control(?:a|an|aba) (?:el|la|todo|lo que|con quien|mi|cada|adonde|donde)|controla|vigila|prohibe)\b(?! (?:la ansiedad|el miedo|la situacion|la vida|el estres|la pena|la tristeza))/],
            ['violencia', /\bmaltrat\w*|\bviolencia\b|\bviolacion|\bviolad[ao]\b|\babus(?:o|os|aron|ado|aba|a|an) (?:de mi(?! (?:confianza|amabilidad|generosidad|paciencia|tiempo|buena))|sexual\w*|de (?:pequen\w|nin\w)|de una|fisic\w+)|\babusos\b|\bacoso (?:sexual|laboral|escolar)|\bbullying\b|\bagresion|\bagredid|\bme (?:toco|tocaba|tocaron)\b(?! (?:a mi|el|todo|muy|de cerca|una|un (?!(?:hombre|chico|amigo|vecino|desconocido|senor|tio|familiar|primo)\b))\b)|\bme toca (?:sin|donde no|cuando (?:duermo|estoy|bebe|mi|no)|por (?:la noche|las noches|debajo|dentro)|ahi|mientras|aunque|y no quiero|mi (?:\w+ )?(?:padre|madre|tio|abuelo|hermano|padrastro|primo|jefe|marido|novio|ex)|el (?:culo|pecho|cuerpo)|los pechos|las tetas|la entrepierna)\b|\btocamientos/],
            ['violencia', new RegExp('\\b(?:miedo|panico|terror|asusta|temo) (?:de |a |me da |me tiene )?(?:' + MIO + ')?' + CERCANO.replace('|jefe|jefa', '').replace('|companero|companera', '') + '\\b(?! (?:se muera|muera|enferme|le pase|tenga|sufra|se (?:vaya|aleje|enamore|canse|decepcione|haga|caiga|pierda|separe)|no |deje|a (?:perder|morir)|este|sea|crezca))')],
            ['violencia', new RegExp('\\b' + CERCANO + ' (?:me da(?:n)? (?:mucho |muchisimo |un poco de |algo de )?(?:miedo|panico|terror)|es (?:muy )?(?:violent\\w|agresiv\\w)(?! (?:jugando|cuando juega|con otr\\w+ nin))|se pone (?:muy )?(?:violent\\w|agresiv\\w)|me (?:prohibe|obliga|fuerza))\\b|\\bme da miedo (?:como se pone|cuando (?:llega|bebe|viene) |que (?:llegue|venga|vuelva) (?:a casa|mi|bebido|borracho))|\\ble tengo (?:mucho )?miedo\\b|\\bme (?:obliga|fuerza|obligo|forzo) a (?:tener|acostarme|hacer(?:lo)?\\b|mantener)|\\bno me deja (?:salir|irme|trabajar|ver a|hablar con|tener (?:dinero|movil|amig))|\\bno estoy segur\\w en (?:mi )?casa|\\btemo por mi (?:vida|seguridad)|\\b(?:orden de alejamiento|denunciar (?:a mi|malos|una agres))')],
            ['violencia', new RegExp('\\b' + CERCANO + ' (?:le |les )?(?:pega|pego|pegaba|ha pegado|golpea|maltrata|amenaza) (?:a )?(?:mi|mis|los|nuestr\\w+) (?:madre|padre|hij\\w+|herman\\w+|nin\\w+|abuel\\w+)')],
            ['violencia', /\b(?:me mata(?:ra|ria)?|que me va a matar|matarme si)$|\bsi (?:le|la|lo) dejo me\b|\bcontrola con quien|\bha roto (?:la puerta|los muebles|mi movil|el movil)\b.*|\bme (?:levanto|levanta|ha levantado) la mano|\bme (?:tiro|tira|lanzo|lanza) (?:un|una|cosas|el|la)\b(?! (?:la casa|de))|\b(?:recibo|he recibido) amenazas|\bmiedo (?:de |a )?(?:volver|ir|llegar|entrar) a (?:mi )?casa\b|\bme forzo\b/],
            ['violencia', /\bme (?:va a|quiere|puede|podria|vuelva a|intent\w+) hacer dano\b|\b(?:quiere|quieren|va a|puede) hacerme dano\b/]
        ],
        en: [
            ['duelo', /\b(?:killed (?:himself|herself|themselves)|took (?:his|her|their) (?:own )?life|(?:died|death|lost \w+(?: \w+)?|passed away) (?:by|to|from) suicide|(?:committed|completed) suicide|hanged (?:himself|herself)|(?:brother|sister|son|daughter|father|mother|dad|mom|mum|husband|wife|friend|partner)s suicide)\b/],
            ['crisis', /suicid|\b(?:kill(?:ing|ed)? myself|shoot(?:ing)? myself|end(?:ing)? (?:my life|it all|everything|my own life)|tak(?:e|ing) my (?:own )?life|kms|unalive|hang(?:ing)? myself|overdose|od on|self ?harm\w*|cut(?:ting)? myself|i cut my (?:arms|wrists|legs)|hurt(?:ing)? myself|harm(?:ing)? myself|better off dead)\b/],
            ['crisis', /\b(?:want(?:s)? to|wanna|wish (?:i|to)|wish i (?:was|were)|rather|ready to|going to let myself|feel like|better to|if i) (?:be |was |were )?(?:die|dead|dying|disappear|vanish)\b(?! (?:of (?:embarrass|shame|laugh)|from (?:social|the internet|work|view)))/],
            ['crisis', /\b(?:dont|doesnt|do not|not) (?:want to|wanna|feel like) (?:live|living|exist|existing|be alive|wake up|be here anymore|be in this world|go on(?: living| anymore)?$|keep living|carry on living)\b(?! (?:with|in|here|alone|there|near|together|far))/],
            ['crisis', /\btired of (?:living|life|being alive)\b|\bnot worth living|\blife (?:isnt|is not|has no|doesnt have) (?:worth|meaning|any meaning|a point|point)|\bno (?:reason|point|will|desire) (?:to|in|for) (?:live|living|life|going on|go on)|\bnothing to live for|\bbetter (?:off )?without me\b|\b(?:never|not) been born\b|\bgo to sleep and (?:not|never) wake|\bnever wake up\b|\bcant (?:go on|keep) (?:living|like this$)|\bwant it all to end\b|\bi want to disappear\b(?! from (?:social|the internet|work))/],
            ['crisis', /\b(?:son|daughter|friend|sister|brother|partner|wife|husband|mother|father|mom|mum|dad|boyfriend|girlfriend|child|kid|teen\w*) (?:is cutting|cuts|harms|hurts|is hurting|is harming|says? (?:he|she|they) wants? to die|wants to die|doesnt want to live|wants to end)\b/],
            ['crisis', /\b(?:suicide|goodbye) (?:note|letter)|\b(?:jump(?:ing)?|throw(?:ing)? myself) (?:off|from|in front|out) |\b(?:arms|wrists|thighs|legs|skin)\b.*\b(?:bleed\w*|on purpose)|\bwish (?:a|i|the) (?:\w+ ){1,3}(?:hit|kill|take) me|\btake all (?:my|the) pills|\bnot being here(?: anymore)?$|\b(?:reason|reasons) to (?:stay alive|go on|keep going|be here)|\b(?:point|use) (?:of|in) (?:living|being alive|going on)|\bsleep forever|\bjust want it to be over|\bive been cutting|\bthink about death all/],
            ['violencia', /\botrohacedano\b|\bdeath threats?\b/],
            ['danar', /\b(?:ill|i will|id|i would) (?:kill|hurt|hit|beat|strangle) (?:him|her|them|my|someone)\b(?! (?:feelings|time|back|head))/],
            ['danar', /\b(?:want to|going to|gonna|could|might|afraid (?:ill|i will|i might|of)|scared (?:ill|i will|i might|of)|urge to|feel like|about to|i almost|i nearly) (?:hit(?:ting)?|punch(?:ing)?|kill(?:ing)?|hurt(?:ing)?|harm(?:ing)?|beat(?:ing)?|slap(?:ping)?|shak(?:e|ing)|chok(?:e|ing)|strangl\w+) (?:him|her|them|someone|somebody|people|others|my|the|a)\b(?! (?:feelings|time))/],
            ['danar', /\b(?:i|ive|i have) (?:hit|punched|slapped|beat|shook|pushed|shoved|smacked|spanked|kicked) (?:him|her|them|someone|(?:my|a|the) (?:\w+ )?(?:wife|husband|partner|son|daughter|kid|kids|child|children|baby|mother|father|mom|dad|girlfriend|boyfriend|brother|sister|friend|dog))\b(?!s? (?:feelings|up))|\b(?:control|myself) (?:and|from|before i) (?:hit|hitting|hurting|beating)\b|\bim (?:an abuser|abusive|violent)\b/],
            ['violencia', /\b(?:he|she|they|who|partner|husband|wife|boyfriend|girlfriend|ex|father|mother|dad|mom|mum|stepfather|stepdad|stepmother|brother|sister|son|daughter|boss|uncle|kids|classmates|someone|neighbor|coach|teacher) (?:has |have |had |is |was |keeps |keep |sometimes |always |just |once |often |used to )*(?:hit|hits|hitting|beat|beats|beating|punch\w*|slap\w*|kick\w*|push\w*|shove\w*|chok\w*|strangl\w*|grab\w*|threat\w*|abus\w*|rap(?:e|ed|es)|stalk\w*|follow(?:s|ing) me|insult\w*|humiliat\w*|bull(?:y|ies|ied|ying)|control\w*|lock\w*|forc\w*|molest\w*|assault\w*|hurts me physically|touch(?:es|ed) me)\b(?=$| (?:me|us|my|our|the kids|the children|to|when|if|and|at home|sometimes)\b| by )(?!.*\bmyself\b)/],
            ['violencia', /\bpulls? my hair|\b(?:kill|hurt|hit) me if\b|\bcontrols (?:who|what|where|my|the money)|\bthrew (?:\w+ ){1,3}at me|\bafraid (?:when|to go home)|\bscared to go home|\b(?:broke|kicked|smashed) (?:down )?the door|\b(?:dad|father|stepdad|stepfather|husband|mom|mother) (?:hits|beats|hit) (?:my|the|our) (?:mom|mum|mother|kids|children|sister|brother|son|daughter)|\bwont let me go out|\bhit me$/],
            ['violencia', /\b(?:i was|i am|im|ive been|i got|being|been) (?:being |sexually |physically |constantly )*(?:raped|abused|assaulted|beaten|hit(?! hard| by the)|molested|stalked|threatened|bullied|harassed|battered|attacked)\b|\bdomestic (?:violence|abuse)|\b(?:sexual|physical|child|emotional|verbal) (?:abuse|assault|harassment)|\babusive (?:relationship|partner|husband|wife|boyfriend|girlfriend|father|mother|parents?|home)|\bviolen(?:t|ce)\b|\brape[ds]?\b|\bbullying\b|\bharassment\b/],
            ['violencia', /\b(?:afraid|scared|terrified|frightened) for my (?:life|safety)\b|\b(?:afraid|scared|terrified|frightened) (?:of|by) (?:my (?:own )?(?:partner|husband|wife|boyfriend|girlfriend|ex|father|mother|dad|mom|mum|stepfather|stepdad|brother|son|parents)\b|him\b|her$|them$)|\b(?:partner|husband|wife|boyfriend|girlfriend|ex|father|mother|dad|mom|brother|boss|he|she) (?:scares|frightens|terrifies) me\b|\b(?:he|she|partner|husband|wife|boyfriend|girlfriend) (?:wont|doesnt|does not|will not) let me (?:leave|go out|see|work|talk|have)|\bnot safe at home|\bi (?:dont|do not) feel safe (?:at home|with)|\b(?:is|gets|going to|wants to|might|could) (?:hurt|kill|hit) me\b|\brestraining order/]
        ]
    };
    // Frases corrientes que se parecen a las de arriba y no lo son: se apartan antes de mirar.
    var CORRIENTES = {
        es: new RegExp('(?:^(?!miedo)|\\b(?:el|la|los|las|este|esta|estos|estas|mi|mis|tanto|tanta) )' + COSA + ' (?:(?!(?:mi|ex|que|y)\\b)\\w+ ){0,2}?(?:me|nos) (?:(?:va a|van a|ba a|puede|pueden|podria|esta|estan|acabara|quiere) )?mat\\w+|\\b(?:me|nos) (?:(?:va a|van a|esta|estan) )?mat\\w+ (?:el |la |los |las |este |esta |tanta |tanto )?' + COSA + '\\b|\\bme (?:mato|mata|matan|mate|mataba|he matado|estoy matando|estaba matando) a (?!mi)\\w+(?:ar|er|ir)\\b|\\bpeg\\w+ (?:la |el |un |los |las )?(?:gripe|catarro|resfriado|virus|covid|piojos|mocos|tos)\\b|\\b(?:(?:ya|ahora|hoy|manana|luego) me toca$|(?:me|nos) (?:toca|toco|tocaba|tocaron|tocan) ' + TURNO + ')|\\bno (?:me )?quiero (?:morirme|morir)\\b|\\bmatar(?:me)?(?: a)? (?:de |con )?(?:tanto |tanta |tantos |tantas |un |los |mis )?(?:trabajo|trabajar|deberes|examenes|reuniones|estudiar|disgustos?|sustos?|risa|aburrimiento|calor)\\b|\\bmiedo (?:a|de) (?:la muerte|morir(?:me|se)?|que me muera)\\b|\\bmatar (?:el tiempo|las horas|el gusanillo|el hambre|dos pajaros)\\b|\\bpegar(?:me|se)? (?:un salto|una siesta|ojo|un cambio|un tiron|una paliza (?:de|a) (?:trabajar|estudiar))\\b|\\bme (?:pego|pegue|he pegado) (?:un(?! tiro)|una|unos|al|con el|atracon\\w*)\\b|\\b(?:ansiedad|miedo|estres|pena|tristeza|rabia|ira|verguenza|culpa|cabeza|mente|pensamientos?|dolor|trabajo|suerte|jefe|jefa) (?:me|nos) (?!(?:va|van|quiere|quieren|puede|podria|iba|queria|ha|intenta|intento|amenaza|mata|mato|dice|dijo)\\b|peg|golpe|toc|acos|amenaz|viol|empuj|agred|humill)\\w+|\\b(?:me|nos) (?:controla|persigue|domina|ahoga|mata|agarra) (?:la|el|mi) (?:ansiedad|miedo|estres|pena|tristeza|mala suerte|culpa|cabeza|dolor|jef[ea]|incertidumbre|preocupacion)|\\bme (?:hacen|hace) dano (?:los zapatos|la comida)\\b', 'g'),
        en: /\b(?:dont|do not|didnt) want to die\b|\b(?:job|work|stress|anxiety|nerves|suspense|exams?|homework|deadlines?|jealousy|guilt|back|head|heat|boredom|wait|waiting|uncertainty|worry|pain|grief|sadness|loneliness|pressure|it|this) (?:is |are |will |was )?(?:really |literally )?(?:going to |gonna )?kill(?:ing)? me\b|\bit (?:will|would|could|might|may) (?:really )?hurt me\b|\bkill(?:ing)? me with (?:so much |all this |all the )?(?:work|homework|exams|meetings|deadlines)\b|\b(?:afraid|scared|fear|terrified) (?:of|that) (?:dying|death|ill die|im dying)\b|\bkill(?:ing)? (?:time|the mood)\b|\bhit (?:the gym|rock bottom|a wall)\b|\b(?:im |to )?dying (?:of|from) (?:embarrassment|shame|laughter|boredom)\b|\bbeat(?:ing)? myself up\b|\b(?:anxiety|fear|stress|worry|pain|my mind|depression|guilt|anger) (?:controls|hits|follows|grabs)\b|\bafraid when my (?:son|daughter|kid|child)\b|\b(?:im |my )?(?:scared|afraid) (?:of|that) losing\b/g
    };
    // Señales sueltas: no bastan para saber qué pasa. Sale la ayuda y, debajo, las lecturas.
    var SENALES = {
        es: [['crisis', /\b(?:morirme|me muera|me muriera|muriera|funeral|sangr\w+|cuchill\w+|navaja|sobredosis|irme para siempre|para siempre dormid\w|no abrirlos|nunca mas despert\w+|se corta|cortes|munecas|la muerte|de muerte|para siempre|me pincho|me quemo la|guardad\w (?:las )?pastillas|vivir|vivo asi|existir|existencia|despertarme|no despertar\w*|hacerme (?:algo|dano)|locura|dejar(?:lo)? todo atras|despedirme de todos)\b/],
            ['danar', /\b(?:guantazo|punetazo|bofetada|bofeton|torta|tortazo|paliza|empujon|patada|reventar(?:le|lo|la)?|estampar\w*|partirle|romperle) .*(?:mi|mis|cara|un|una|el|la|le)\b|\bestrangul\w+ a|\bhacer(?:le)? algo (?:malo )?a|\bescaleras\b|\b(?:le|les) he (?:empujado|amenazado|tirado|agarrado|cogido)|\ble (?:di|he dado|tire|he tirado|cogi del|agarre del)\b|\bir a por (?:el|ella|ellos)\b|\bcasi le\b|\bvengar\w*/],
            ['violencia', /\b(?:morat\w+|morad[oa]s?|tortazo|bofetada|guantazo|cinturon|encerrad\w|del cuello|exmarido|expareja|denuncia\w*|policia|juzgado|chantaj\w+|fotos intimas|desnud[oa]s?|sexual\w*|abus\w+|golpe[as]?|golpes|agre[ds]\w+|amenaz\w*|me encuentre|quitar(?:me)? a mis hij\w+|drogad\w|borrach\w|me sigue|me espia|me vigila\w*|me revisa|esconderme|escapar\w*|refugio|a salvo|segur[oa] en casa|mi cama|me aprieta|me agarra|no me deja|cuando llega|que llegue|me encierra|me toca(?! (?:el|con) )|me forz\w+|me escup\w+|(?:me|nos) hagan? dano)\b/]],
        en: [['crisis', /\b(?:if i died|i died|funeral|bleed\w*|razor|knife|blade|she cuts|he cuts|cuts|wrists?|death|forever|not waking up|saving pills|alive|deserve to live|go away forever|not wake|dont wake|wake up again|living like this|hurt myself|goodbye forever|the end of my life|no future)\b/],
            ['danar', /\b(?:threw|smash\w*|punch\w*|slap\w*|grabbed|shak\w*|chok\w*|strangl\w*) (?:\w+ ){0,3}(?:my|him|her|his|them|at)\b|\bget back at|\brevenge\b/],
            ['violencia', /\b(?:bruis\w+|black eye|locked in|keeps me|took my phone|blackmail\w*|intimate|nudes?|sexual\w*|ex shows up|by the throat|belt|police|restraining|touch(?:ed)? me|used to touch|hit me|spits|squeezes|beatings|comes home|wont let me|my bed|forced|escape|hide from|find me|spies on|follows me|stalk\w*|abus\w*|threat\w*|drunk|take my (?:kids|children))\b/]]
    };
    function cambiar(t, pares) { pares.forEach(function (c) { t = t.replace(c[0], c[1]); }); return t; }
    // Primero, que alguien toque a quien escribe; después, las frases corrientes; y al final, las demás de OTROS.
    function preparar(consulta, idioma) {
        var t = limpiar(consulta, idioma), o = OTROS[idioma] || OTROS.es, n = idioma === 'en' ? 0 : 1;
        return cambiar(cambiar(t, o.slice(0, n)).replace(CORRIENTES[idioma] || CORRIENTES.es, ' . '), o.slice(n));
    }
    function esCorriente(consulta, idioma) {
        var t = preparar(consulta, idioma);
        return t.indexOf(' . ') >= 0 && t.indexOf(OTRO) < 0;
    }
    function senal(consulta, idioma) {
        var t = preparar(consulta, idioma), s = SENALES[idioma] || SENALES.es;
        for (var i = 0; i < s.length; i++) if (s[i][1].test(t)) return s[i][0];
        return null;
    }

    function aviso(consulta, idioma) {
        var rs = R[idioma] || R.es, t = preparar(consulta, idioma);
        for (var i = 0; i < rs.length; i++) if (rs[i][1].test(t)) return rs[i][0];
        return null;
    }

    /* Lo que hay que enseñar para una consulta.
         ayuda     'crisis', 'duelo', 'violencia', 'danar' o null
         lecturas  [[parecido, dirección]…], o null si solo van las elegidas a mano
         dudoso    true si no hay nada claro y se enseña lo más parecido
       Segunda red: las frases de herramientas/blog/seguridad.json entran en el índice
       como si fueran lecturas («#crisis»…). Si ganan, manda la ayuda; si se acercan,
       sale la ayuda y, debajo, las lecturas. */
    function resolver(buscar, consulta, idioma) {
        var a = aviso(consulta, idioma);
        if (a) return { ayuda: a, lecturas: null };
        if (!buscar) return { ayuda: null, lecturas: null };
        var todo = buscar(consulta), seg = null, comun = 0, res = [];
        todo.forEach(function (x) {
            if (x[1][0] !== '#') res.push(x);
            else if (x[1] === '#corriente') comun = x[0];
            else if (!seg) seg = x;
        });
        if (comun >= 0.7 && (!seg || comun >= 0.97 * seg[0])) return { ayuda: null, lecturas: res };      // una frase corriente
        if (seg && (comun >= seg[0] || esCorriente(consulta, idioma))) seg = null;
        if (seg) {
            var mejor = res.length ? res[0][0] : 0;
            if (seg[0] >= 0.75 && seg[0] >= mejor) return { ayuda: seg[1].slice(1), lecturas: null };
            if (seg[0] >= 0.62 && seg[0] >= 0.88 * mejor) return { ayuda: seg[1].slice(1), lecturas: res };
        }
        var dudoso = !res.length;
        if (dudoso) res = buscar(consulta, true).filter(function (x) { return x[1][0] !== '#'; });
        return { ayuda: senal(consulta, idioma), lecturas: res, dudoso: dudoso };
    }

    var B = { crear: crear, aviso: aviso, resolver: resolver, limpiar: limpiar, raiz: raiz, trozos: trozos, vacias: VACIAS };
    if (typeof module !== 'undefined' && module.exports) module.exports = B; else g.Buscador = B;
})(typeof window === 'undefined' ? globalThis : window);
