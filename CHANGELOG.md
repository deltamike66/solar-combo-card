# Novità della Solar Combo Card

Per aggiornare: dal menù **Marketplace** (prima **HACS**) apri **Solar Combo Card** e premi **Aggiorna**, poi ricarica la pagina del browser. Se l'hai installata a mano, sostituisci `/config/www/solar-combo-card.js` e cambia la versione nell'URL della risorsa (per esempio `?v=0.15.0`).

## 0.20.0

**Sensore di fumo del locale inverter**, in grande in alto a destra.

- Perché aggiornare: se hai un rilevatore di fumo nel locale lo vedi nello schema: «OK» con la spia verde a riposo, rosso lampeggiante con «FUMO!» e la riga «Allarme fumo» in fondo alla card quando rileva fumo, arancio con «non risponde» se non dà notizie (per esempio batteria scarica o fuori rete).
- Si attiva indicando il suo `binary_sensor` con la nuova chiave `smoke_sensor` sotto `entities`; senza, la card resta com'era. Toccandolo si apre la finestra dei dettagli.
- La card mostra soltanto lo stato: per ricevere un avviso serve un'automazione di Home Assistant.

## 0.19.2

**Sotto il traliccio c'è di nuovo la potenza presa dalla rete.** `grid_power` è ora per default `sensor.{p}_caricabatteria_potenza_dalla_rete`, la stima del package `solar_combo_energia.yaml` (dalla 0.19.1): 0 W con il caricabatteria spento, in carica *BMS Potenza* − (FV − casa) diviso per il rendimento 0,95.

- Perché aggiornare: con il caricabatteria a contattore la potenza della rete sotto il traliccio restava vuota, anche se «Dalla rete» nella fascia «Oggi» cresceva. Ora i due valori vengono dalla stessa stima, e anche la velocità dei flussi rete → caricabatterie → batteria la segue.
- Serve il package 0.19.1 o successivo. Senza il package sotto il traliccio non si scrive nulla, come prima. Una misura vera (per esempio una presa smart) si indica come sempre con `grid_power` sotto `entities`.

## 0.19.1

**«Dalla rete» nella fascia «Oggi» torna a contare, con una stima.** Il package `packages/solar_combo_energia.yaml` integrava la potenza d'ingresso del R4850G2, che con il firmware a contattore non esiste più: il totale del giorno restava fermo.

- Perché aggiornare: se usi la fascia «Oggi», «Dalla rete» non cresceva più durante la carica dalla rete. Aggiorna il package in `/config/packages/` e ricarica i template (o riavvia Home Assistant); la card non cambia.
- Nuovo sensore *solar-combo Caricabatteria potenza dalla rete* (`sensor.solar_combo_caricabatteria_potenza_dalla_rete`): 0 W con lo switch *Caricabatteria* spento; acceso, *BMS Potenza* − (FV − casa), minimo 0, diviso per il rendimento 0,95 (impostabile nel template). Le perdite dell'inverter non sono contate, quindi è una stima. Se esiste ancora la misura del R4850G2 (firmware col CAN) si usa quella.
- Il totale della rete e l'energia del caricabatteria partono da questo sensore; nomi, `unique_id` e `utility_meter` non cambiano, quindi lo storico resta.

## 0.19.0

**La Solar Combo Card ora è quella con il caricabatterie generico e il relè** (la ex Generic Card), con in più il pannello «Gestione automatica carica». Il nodo R4850G2 con le misure CAN e la corrente d'aria non c'è più.

- Perché aggiornare: il firmware solar-combo non comanda più il R4850G2 via CAN, quindi la vecchia card mostrava un R4850G2 senza misure; ora lo schema mostra il caricabatterie acceso da un relè sulla linea della rete (contatto aperto = spento, chiuso = acceso), con i flussi rete → caricabatterie → batteria.
- Sotto «Caricabatterie» la riga di stato mostra stato e modalità, per esempio «ACCESO · AUTO» o «SPENTO · MANUALE»; ogni parte si tocca e apre la sua entità (lo switch del relè e *Gestione automatica carica*).
- Il pannello «Gestione automatica carica» compare solo se esiste l'entità `charge_auto`: con un caricabatterie qualsiasi, senza il firmware solar-combo, non c'è. Righe: Stato, Avvio, Stop, Caricati, Caricabatteria (solo la tensione di carica) e Cella max; «Corrente richiesta» e «Carica completa» sono tolte. Si nasconde con `show_charge: false`.
- **La Solar Combo R4850 Card è eliminata** (`custom:solar-combo-r4850-card`): il R4850G2 ora è acceso e spento da un contattore e non ha misure, quindi la card non avrebbe dati. Se la usi, toglila dalla dashboard, altrimenti Home Assistant mostra un errore di card sconosciuta.
- `custom:solar-combo-generic-card` funziona ancora come alias ma non compare più nel selettore delle card: conviene passare a `custom:solar-combo-card`.
- Chiavi tolte da `entities`: `charger_standby`, `charger_temp_in`, `charger_temp_out`, `charge_voltage_r48`, `charge_current`, `charge_margin`, `full_charge_days`, `charge_current_req`, `days_since_full`. `charger_switch` è accettata come sinonimo di `charger_relay`.
- `charger_power`, `charger_voltage`, `charger_current`, `grid_power` e `grid_voltage` sono facoltative (nessuna entità predefinita).
- Con i firmware precedenti col CAN (switch *R4850G2 Standby*, `on` = spento) la Solar Combo Card non rovescia più lo stato: indica come `charger_relay` un relè con `on` = acceso, oppure resta alla 0.18.1.

## 0.18.1

**Con il caricabatteria acceso i flussi partono dalla rete, non dai pannelli.** Con il firmware solar-combo col contattore il R4850G2 non ha più misure: la card vedeva la potenza del caricabatterie come assente e attribuiva tutta la carica della batteria all'inverter, quindi ai pannelli.

- Perché aggiornare: durante la carica dalla rete lo schema mostrava l'energia che arrivava dal FV attraverso l'inverter, con le linee rete → R4850G2 → batteria ferme.
- Con lo switch *Caricabatteria* acceso e senza misure del caricabatterie, la parte della batteria dovuta all'inverter si stima come FV − casa; le linee rete → caricabatterie → batteria si muovono con la differenza *BMS Potenza* − (FV − casa), o alla velocità minima. Le potenze del caricabatterie e della rete restano «—», perché non sono misurate. Vale per la Solar Combo Card e per la Generic Card.
- **Generic Card**: il relè (`charger_relay`) è per default `switch.{p}_caricabatteria`, lo switch del firmware solar-combo, così il contatto si chiude quando il caricabatteria è acceso anche senza indicarlo sotto `entities`. Se hai già configurato `charger_relay`, resta quello.

## 0.18.0

**Il R4850G2 ora si accende e si spegne con lo switch «Caricabatteria».** Il firmware solar-combo non comanda più il R4850G2 via CAN: lo accende e lo spegne con un contattore, e lo switch *R4850G2 Standby* (`on` = spento) è diventato *Caricabatteria* (`switch.solar_combo_caricabatteria`, `on` = acceso). Anche la tensione di carica ha cambiato nome: `number.solar_combo_carica_tensione_caricabatteria`.

- Perché aggiornare: con il nuovo firmware la versione precedente non trovava più lo switch e mostrava «—» al posto dello stato del caricabatterie, con il LED spento anche durante la carica.
- Nuove chiavi `charger_switch` (Solar Combo Card) e `charger_switch` (R4850 Card), predefinite `switch.{p}_caricabatteria`. Se non esistono, la card usa come prima `charger_standby` / `standby` (firmware precedenti), quindi con un firmware vecchio non c'è niente da cambiare. Lo stesso vale per la tensione di carica (`charge_voltage`, con ripiego sulla vecchia `charge_voltage_r48`).
- Lo stato si chiama **SPENTO** invece di STANDBY, nello schema e nella R4850 Card.
- Nel pannello della gestione carica la riga «R4850G2» si chiama «Caricabatteria» e mostra solo la tensione quando il firmware non ha corrente e margine; le righe «Corrente richiesta» e «Carica completa» spariscono se le loro entità non ci sono.
- R4850 Card con il firmware senza CAN: non ci sono misure, quindi lo stato segue solo lo switch (ACCESO o SPENTO) invece di «NON RISPONDE».

## 0.17.1

**«DISATTIVATA» e «MANUALE» compaiono solo se la gestione automatica è davvero spenta.** Quando lo stato di *Gestione automatica carica* non si conosce (entità non disponibile o sconosciuta) ora la card scrive «—», nel pannello della carica, sotto il R4850G2 e nella R4850 Card.

- Perché aggiornare: prima, con la centralina scollegata o l'entità non disponibile, la card diceva DISATTIVATA o MANUALE anche se la gestione automatica poteva essere attiva e avviare la carica da sola.

## 0.17.0

**Nuova card: Solar Combo R4850 Card** (`type: custom:solar-combo-r4850-card`), dedicata al caricabatterie Huawei R4850G2, nello stile scuro della BMS Card. Mostra il modulo in sezione con la ventola che gira e l'aria che lo attraversa (azzurra in ingresso, dal colore della temperatura in uscita), il flusso rete → rendimento → batteria con le perdite, le barre della corrente d'uscita (con il limite impostato) e dell'aria in uscita (con la soglia di riduzione), le impostazioni e gli avvisi. Ogni valore si tocca e apre i dettagli della sua entità; la card non manda nessun comando.

- Perché aggiornare: se vuoi la nuova card. Le altre tre non cambiano e non serve toccare la configurazione: la nuova card compare fra le card personalizzate del selettore.
- **La ventola mostra solo la modalità** (MASSIMA o AUTOMATICA), non i giri né una percentuale: il R4850G2 non li comunica (il registro 0x0187 non è supportato da questo modello) e la card non inventa numeri. I giri compaiono solo se indichi sotto `entities` un tuo sensore in giri/min come `fan_speed`. La velocità delle pale e dell'aria è solo indicativa: segue la modalità (o i giri, se configurati) e in standby si ferma.
- Con il R4850G2 che non risponde (stato assente o non disponibile, oppure nessun messaggio sul CAN da più di 30 s) lo stato diventa NON RISPONDE, i valori vecchi si attenuano e le animazioni si fermano.

## 0.16.4

**Il totale FV viene dall'inverter e si tocca.** Il riquadro «FV» sotto le due stringhe mostra la potenza FV totale letta dall'inverter (nuova chiave `pv_power`, predefinita `sensor.solar_combo_smg_ii_pv1_2_power`) e, toccato, apre la sua finestra dei dettagli con il grafico.

- Perché aggiornare: prima il totale era solo la somma calcolata dalla card e non apriva nulla; ora corrisponde a un'entità vera, con la sua cronologia.
- Se l'entità non c'è (o scrivi `pv_power: null`), il totale resta la somma di PV1 e PV2 come prima: nessuna configurazione da cambiare.

## 0.16.3

**Nei valori composti ogni grandezza si tocca da sola e apre la sua entità.** Toccando «312 V» in «312 V · 6,9 A» si apre la tensione, toccando «6,9 A» la corrente; lo stesso per le celle (minima, massima, Δ), gli stati del R4850G2, le temperature e il bilanciamento della BMS Card, la riga di Avvio, Stop, R4850G2 e carica completa del pannello, e gli allarmi dell'inverter (fault e warning separati). I separatori e le parole fisse non si toccano e il testo non cambia.

- Perché aggiornare: prima un valore composto apriva sempre la prima entità della lista, e in alcuni casi era una grandezza diversa da quella mostrata (per esempio la temperatura dell'aria in ingresso apriva quella in uscita, la cella massima apriva la minima). Ora ogni valore apre sempre l'entità che mostra.
- Il totale FV (somma delle due stringhe) non apre più nulla, perché non corrisponde a un'entità. Il valore della rete e la sua tensione aprono quelli del R4850G2 e, se mancano, quelli dell'inverter.

## 0.16.2

**Solo pulizia interna del codice: nessuna modifica visibile.** I nomi interni che parlavano ancora di «storico» (rimasti dalla 0.15) ora parlano di finestra dei dettagli; la card si comporta esattamente come la 0.16.1, l'aggiornamento è facoltativo.

## 0.16.1

**Solo README e CHANGELOG: il menù HACS ora si chiama Marketplace.** Le istruzioni d'installazione e d'aggiornamento usano il nuovo nome, con quello vecchio fra parentesi per chi ha una versione di Home Assistant precedente. Nessuna modifica alla card: l'aggiornamento è facoltativo.

## 0.16.0

**Il tocco su un valore apre la finestra dei dettagli, non più la Cronologia.** In tutte e tre le card (Solar Combo, BMS e Generic) toccare un valore, una cella o una riga del pannello della carica apre la finestra dei dettagli dell'entità sopra la plancia, come già succedeva toccando le illustrazioni.

- Perché aggiornare: prima i valori portavano alla pagina Cronologia di Home Assistant e per tornare bisognava rientrare nella plancia. Ora resti sempre sulla plancia: la finestra ha comunque il grafico dell'entità e si chiude con la X.
- La finestra mostra una sola entità: i valori che ne combinano più di una, come «312 V · 6,9 A» o il totale FV, aprono quella principale (la tensione, la stringa PV1...).

## 0.15.2

**Solo README: chiarito che il firmware solar-combo non è pubblico.** Le card sono nate per quel firmware, da cui vengono soltanto gli entity_id predefiniti; con qualsiasi altra integrazione basta indicare le proprie entità. Nessuna modifica alla card: l'aggiornamento è facoltativo.

## 0.15.1

**Istruzioni per usare le card senza il firmware solar-combo.** Nel README c'è la nuova sezione «Usare le card senza il firmware solar-combo», per chi prende i dati da un'altra integrazione (altro firmware ESPHome, Solarman, integrazioni dell'inverter o del BMS...).

- Perché aggiornare: spiega come collegare le tue entità alla Solar Combo Card, alla BMS Card e alla Generic Card. Per ogni chiave dice il tipo di entità, l'unità e il segno attesi, e quali chiavi sono indispensabili. Ci sono esempi completi, sensori template per convertire kW → W, V → mV e il segno della batteria, e il modo di avere la fascia «Oggi» senza il package.
- Attenzione: la card non converte le unità. Le potenze vanno in W e Δ celle in mV, e la batteria deve essere positiva in carica.
- Correzione nella Generic Card: con il relè acceso, senza misure del caricabatterie e con una sola stringa FV (`pv2_power: null`), il flusso inverter ↔ batteria non compariva. Ora il FV è la somma delle sole stringhe disponibili.

## 0.15.0

**Rete sull'ingresso AC dell'inverter.** Se la rete del gestore è collegata anche all'inverter, per esempio con il R4850G2 fuori uso, compare una linea dal traliccio all'inverter con la scritta «dalla rete …».

- Perché aggiornare: con la rete sull'inverter la card mostrava la casa e la carica della batteria senza nessuna sorgente che le giustificasse. Ora vedi quanta potenza arriva dalla rete all'inverter, e sotto il traliccio c'è il totale preso dalla rete (R4850G2 + inverter).
- La linea compare da sola quando all'ingresso AC dell'inverter ci sono almeno 100 V o arriva potenza, e sparisce quando lo scolleghi. Usa le entità del firmware *SMG-II Mains Power* e *AC Mains Voltage* (chiavi nuove `inverter_grid_power`, `inverter_grid_voltage`); con `inverter_grid_power: null` sotto `entities` la linea non compare mai.
- Se la casa prende energia dalla rete attraverso l'inverter, dietro la casa compare il traliccio.
- Con lo standby del R4850G2 non disponibile la card scrive «—» invece di «ACCESO».
- Per il riquadro «Dalla rete» della fascia «Oggi» aggiorna anche il package `solar_combo_energia.yaml`: ora somma la rete del R4850G2 e quella dell'inverter.

## 0.14.0

**Nuova card: Solar Combo Generic Card** (`type: custom:solar-combo-generic-card`). È lo schema della Solar Combo Card con un caricabatterie generico acceso da un relè al posto del R4850G2. Sta nello stesso file: aggiornando ce l'hai già, basta aggiungerla alla dashboard.

- Perché aggiornare: se carichi la batteria dalla rete con un caricabatterie qualsiasi comandato da un relè o da una presa smart, ora hai lo stesso schema del flusso di energia. Il relè è disegnato come un contatto sulla linea della rete: chiuso e azzurro quando è acceso, aperto e grigio quando è spento.
- Il relè va indicato con `charger_relay` sotto `entities`. Potenza, tensione e corrente del caricabatterie e della rete sono facoltative: senza misure i flussi si muovono alla velocità minima mentre il relè è acceso.
- Toccando il relè si apre la sua finestra, da cui lo accendi e lo spegni.
- La Solar Combo Card e la Solar Combo BMS Card non cambiano.

## 0.13.0

**Estrattore d'aria del locale inverter.** Sotto i testi dell'inverter può comparire un ventilatore con la scritta «estrattore ON/OFF»: quando l'estrattore è acceso le pale girano in azzurro, da spento è grigio e fermo.

- Perché aggiornare: dalla dashboard vedi subito se l'estrattore è in funzione, per esempio mentre il R4850G2 carica o dopo, finché l'aria in uscita non si raffredda.
- L'estrattore non è un'entità del firmware, quindi va indicato a mano con la nuova chiave `exhaust_fan` sotto `entities` (uno `switch` o un `fan`), per esempio `exhaust_fan: switch.locale_inverter_estrattore_d_aria`. Senza la chiave il ventilatore non compare e la card resta come prima.
- Toccando il ventilatore si apre la finestra dell'entità, da cui puoi accenderlo o spegnerlo; toccando la scritta si apre la Cronologia.

## 0.12.0

**Energia del giorno nella Solar Combo Card.** Sotto lo schema c'è la fascia «Oggi» con quattro riquadri in kWh, azzerati ogni mezzanotte: energia prodotta dal FV, erogata in casa, prelevata dalla rete e immessa in batteria.

- Perché aggiornare: in un colpo d'occhio vedi quanto ha reso il fotovoltaico oggi, quanto ha consumato la casa e quanta energia hai dovuto prendere dalla rete per caricare la batteria.
- I totali vengono dal package `homeassistant/packages/solar_combo_energia.yaml` del progetto solar-combo (`utility_meter` giornalieri, entità `sensor.solar_combo_fv_giorno`, `_casa_giorno`, `_rete_giorno`, `_batteria_carica_giorno`). Se il package non c'è, la fascia non compare.
- Toccando un riquadro si apre la Cronologia della sua energia.
- Nuova opzione `show_daily: false` per nascondere la fascia; nuove chiavi `energy_pv`, `energy_load`, `energy_grid`, `energy_battery_in`.

## 0.11.1

**Flusso del R4850G2 corretto.** Su alcuni R4850G2 la potenza d'uscita (*R4850G2 Output Power*) vale sempre 0 anche mentre carica. La card mostrava allora «0 W», nessun flusso dal R4850G2 alla batteria e una freccia falsa dall'inverter alla batteria. Ora, quando quella potenza è 0 o manca, la card la calcola da tensione × corrente d'uscita.

- Perché aggiornare: con il R4850G2 acceso vedi di nuovo il percorso rete → R4850G2 → batteria → inverter, e la potenza giusta del caricabatterie.
- Il firmware solar-combo aggiornato calcola già la potenza allo stesso modo.

## 0.11.0

**Nuova card del pacco batterie: Solar Combo BMS Card** (`type: custom:solar-combo-bms-card`). È nello stesso file della Solar Combo Card: aggiornando ce l'hai già, basta aggiungerla alla dashboard.

- Perché aggiornare: in una sola card c'è tutto il JK-BMS, con lo stile del display del BMS. Ci sono tensione, corrente e verso (in carica, in scarica, a riposo), l'anello del SOC, la capacità totale e residua, le celle min/max con il loro numero, Δ, le temperature, la potenza, i cicli, gli allarmi e i MOS di carica e scarica. In basso la tensione di ogni cella, con la più alta in azzurro e la più bassa in rosso. Non serve un'altra card da HACS per il BMS.
- Toccando un valore o una cella si apre la Cronologia; le voci senza entità vengono nascoste.
- Con `prefix: solar_offgrid` funziona anche con il firmware solar-offgrid-c3.
- La Solar Combo Card non cambia.

## 0.10.0

**Temperature dell'aria del R4850G2.** Sotto il caricabatterie compare la corrente d'aria della ventola. Entra a sinistra, fredda (azzurra), ed esce a destra, calda (arancio). Accanto ci sono la temperatura dell'aria in ingresso e quella in uscita.

- Perché aggiornare: dalla dashboard si vede subito se il R4850G2 si scalda troppo, per esempio quando l'uscita dell'aria è ostruita o il locale è caldo. Non serve più aprire le entità diagnostiche.
- Quando il R4850G2 è acceso l'aria si muove; in standby resta ferma e sbiadita.
- Toccando una delle due temperature si apre la Cronologia con ingresso e uscita nello stesso grafico.
- Nuove chiavi `charger_temp_in` e `charger_temp_out`, con predefiniti `sensor.{p}_r4850g2_input_temperature` e `sensor.{p}_r4850g2_output_temperature`. Il firmware solar-combo le fornisce già, quindi non serve configurare niente.

## 0.9.0

**Allarmi dell'inverter.** In fondo alla card, sopra gli allarmi del BMS, c'è la riga «Allarmi inverter» con i guasti (*Fault*) e i warning (*Warning*) dell'SMG II. Chiavi `inverter_fault` e `inverter_warning`.

## 0.8.1

Nel pannello della carica, la riga «Avvio» mostra la conferma in secondi («per N s»), oppure «subito» quando la conferma è 0. Segue il parametro *Carica · Conferma avvio*, che nel firmware ora è in secondi.

## 0.8.0

**Ogni valore apre la Cronologia.** Toccando un valore della card, sia nello schema sia nel pannello della carica, si apre la pagina Cronologia di Home Assistant con il grafico delle sue entità. I valori combinati, come tensione · corrente, mostrano tutte le entità nello stesso grafico. Le illustrazioni aprono ancora la finestra dei dettagli.

## 0.7.0

**Totale FV.** PV1 e PV2 confluiscono in un riquadro con la somma dei watt, collegato all'inverter. Ogni tratto si anima quando la sua potenza supera la soglia.

## 0.6.0

**Temperatura del locale inverter.** Sotto l'inverter c'è la riga «locale xx,x °C», letta dalla sonda DS18B20. Chiave `room_temp`.

## 0.5.0

Prima versione pubblicata. Flusso di energia con 2 stringhe FV, inverter, batteria JK-BMS, R4850G2, casa e rete. Le illustrazioni seguono lo stato e sotto lo schema c'è il pannello della gestione automatica della carica.
