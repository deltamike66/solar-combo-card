# Solar Combo Card

Card Lovelace per Home Assistant con il flusso di energia dell'impianto **solar-combo**:

- 2 stringhe fotovoltaiche (PV1, PV2) dell'inverter;
- inverter Easun SMG II, sempre in off-grid;
- batteria con JK-BMS;
- caricabatterie acceso e spento da un relè (per default lo switch *Caricabatteria* del firmware solar-combo, ma va bene qualsiasi relè o presa smart);
- casa, cioè l'uscita AC dell'inverter;
- rete del gestore, che di norma entra solo nel caricabatterie, attraverso il relè. Se è collegata anche all'ingresso AC dell'inverter compare una seconda linea dal traliccio all'inverter;
- il pannello **Gestione automatica carica** del firmware solar-combo, che compare solo se esiste l'entità `charge_auto`.

![Anteprima](img/anteprima-generic.png)

`custom:solar-combo-generic-card` è il vecchio nome di questa card (era la variante col relè): è ancora accettato, ma non compare più nel selettore.

> **Firmware.** Le card sono nate per *solar-combo*, un firmware ESPHome per questo impianto che **non è pubblico**; nel README ne compare anche una variante, *solar-offgrid-c3*, anch'essa non pubblica. Da quei firmware vengono soltanto gli entity_id predefiniti (`sensor.solar_combo_...`). Con qualsiasi altra integrazione basta indicare le proprie entità: vedi [Usare le card senza il firmware solar-combo](#usare-le-card-senza-il-firmware-solar-combo).

Nello stesso file ci sono anche la **[Solar Combo BMS Card](#solar-combo-bms-card)**, la card del pacco batterie con il JK-BMS.

C'è anche una **[plancia completa già pronta](#plancia-solare)**, con grafici giornalieri, mensili e bimestrali, bolletta, batteria e inverter.

Le novità di ogni versione, e perché conviene aggiornare, sono in [CHANGELOG.md](CHANGELOG.md).

Ogni elemento è un'illustrazione SVG disegnata nella card, senza file esterni. Alcuni dettagli seguono lo stato:

- il sole sul pannello quando la stringa produce;
- le finestre accese quando la casa consuma;
- dietro la casa, un sole quando la casa va a solare (le stringhe producono) e una batteria quando va a batteria (la batteria dà energia all'inverter); compaiono tutti e due quando il fotovoltaico copre solo una parte del consumo. Se la casa va a batteria mentre il caricabatterie carica dalla rete, accanto alla batteria compare anche un traliccio: l'energia arriva dalla rete attraverso il bus della batteria;
- il riempimento della batteria in base al SOC (rosso sotto il 20%, arancio sotto il 40%), con il fulmine quando è in carica;
- il **relè** disegnato come contatto sulla linea tra la rete e il caricabatterie: chiuso (azzurro, ON) quando il caricabatterie è acceso, aperto (grigio, OFF) quando è spento. Toccando il relè si apre la sua finestra, da cui lo puoi accendere e spegnere;
- il LED verde del caricabatterie, con un alone che pulsa, quando è acceso;
- la scintilla sul traliccio quando la rete fornisce energia;
- la linea traliccio → inverter, con la scritta «dalla rete …», solo quando all'ingresso AC dell'inverter ci sono almeno 100 V o arriva potenza. Allora sotto il traliccio c'è il totale preso dalla rete (caricabatterie + inverter) e, se la casa assorbe dalla rete attraverso l'inverter, dietro la casa compare il traliccio;
- sotto i testi dell'inverter, l'estrattore d'aria del locale con la scritta «estrattore ON/OFF»: le pale girano in azzurro quando è acceso, da spento è grigio e fermo. Compare solo se configuri la chiave `exhaust_fan` (vedi sotto), perché l'estrattore non è un'entità del firmware. Toccando il ventilatore si apre la sua finestra (da lì si accende e si spegne), toccando la scritta la finestra dei dettagli dell'estrattore;
- in alto a destra, in grande, il sensore di fumo del locale: «OK» con la spia verde a riposo; rosso lampeggiante con «FUMO!», e in fondo alla card la riga «Allarme fumo», quando rileva fumo; arancio con «non risponde» se il sensore non risponde. Compare solo se configuri la chiave `smoke_sensor`. La card mostra soltanto lo stato: per essere avvisato sul telefono serve un'automazione di Home Assistant.

| Flusso | Potenza mostrata |
|---|---|
| PV1, PV2 → totale FV | potenza di ogni stringa |
| totale FV → inverter | somma delle due stringhe, scritta nel riquadro tra i pannelli e l'inverter |
| inverter → casa | *SMG-II Output Active Power* |
| inverter ↔ batteria | *BMS Potenza* − potenza del caricabatterie (`charger_power`): il caricabatterie carica la batteria direttamente sul bus DC, quindi la sua potenza va tolta dal totale del BMS. Con il relè acceso e senza misure si stima come FV − casa. Freccia ↓ verso la batteria, ↑ verso l'inverter |
| rete → caricabatterie | `grid_power` (per default la stima del package energia); senza, con il relè acceso, la stessa stima di caricabatterie → batteria |
| rete → inverter | *SMG-II Mains Power*, solo con l'ingresso AC dell'inverter collegato |
| caricabatterie → batteria | `charger_power` (o tensione × corrente), se configurata; senza misure, con il relè acceso, *BMS Potenza* − (FV − casa), o la velocità minima se la stima è sotto la soglia |

I puntini si muovono nel verso del flusso, più veloci quando la potenza è più alta. Sotto la soglia (`threshold`, 10 W se non la imposti) il flusso è fermo e gli indicatori sono spenti.

La velocità si regola con due opzioni. Un ciclo dell'animazione dura 1,5 s / (1 + W / `flow_scale`), ma mai meno di 1,5 s / `flow_max_speed`:

- `flow_scale` (fondo scala, in W, predefinito 500) è la potenza a cui i puntini vanno al doppio della velocità di partenza. Più è alto, più servono watt per accelerare.
- `flow_max_speed` (predefinito 6) è la velocità massima, come multiplo di quella di partenza: oltre questo valore i puntini non accelerano più.

| Potenza | `flow_scale: 500`, `flow_max_speed: 6` (predefiniti) | `flow_scale: 1500`, `flow_max_speed: 10` |
|---|---|---|
| 100 W | 1,25 s | 1,40 s |
| 1000 W | 0,50 s | 0,90 s |
| 3000 W | 0,25 s (massimo) | 0,50 s |
| 6000 W | 0,25 s | 0,30 s |

Sotto il titolo «Caricabatterie» c'è la riga di stato: ACCESO o SPENTO (segue il relè), più AUTO o MANUALE a seconda di *Gestione automatica carica* («—» se lo stato non è disponibile; senza l'entità `charge_auto` solo ACCESO o SPENTO). Toccando lo stato si apre il relè, toccando la modalità la gestione automatica. Potenza, tensione e corrente del caricabatterie e potenza e tensione della rete compaiono solo se configuri le loro entità.

Sotto lo schema c'è la fascia **Oggi** con l'energia del giorno, in kWh, azzerata a mezzanotte:

- **Prodotta FV**: energia prodotta dalle due stringhe;
- **In casa**: energia erogata in casa dall'uscita AC dell'inverter;
- **Dalla rete**: energia prelevata dalla rete, dal caricabatterie e dall'ingresso AC dell'inverter. Con il caricabatterie a contattore senza misure è una stima: BMS Potenza − (FV − casa), diviso per il rendimento 0,95;
- **In batteria**: energia immessa in batteria, dal FV e dal caricabatterie insieme.

I totali li calcola Home Assistant con il package [`packages/solar_combo_energia.yaml`](https://github.com/deltamike66/solar-combo-card/blob/main/packages/solar_combo_energia.yaml) di questo repository. Integra le potenze in kWh e ha gli `utility_meter` con ciclo giornaliero, che si azzerano a mezzanotte. Senza il package i riquadri non compaiono; `show_daily: false` nasconde la fascia.

Per installarlo:

1. Copia il file in `/config/packages/solar_combo_energia.yaml` (crea la cartella `packages` se non c'è). Il nome del file diventa il nome del package: solo minuscole, cifre e `_`.
2. Se non c'è già, aggiungi in `configuration.yaml`:

   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```

3. Riavvia Home Assistant.

Il package legge le entità del dispositivo ESPHome `solar-combo` (`sensor.solar_combo_...`). Se il tuo dispositivo ha un altro nome, o non usi quel firmware, sostituisci le entità nel file (vedi [Fascia «Oggi» senza il package](#fascia-oggi-senza-il-package)).

Più in basso c'è il pannello **Gestione automatica carica**, con lo stato e i parametri: le soglie di avvio e di stop sulla cella minima, la conferma, gli Ah minimi e quelli caricati, la tensione di carica del caricabatterie e le soglie di cella massima. Compare solo se esiste l'entità `charge_auto` (con un caricabatterie qualsiasi, senza il firmware solar-combo, non si vede); `show_charge: false` lo nasconde sempre. In fondo alla card ci sono i guasti e i warning dell'inverter (*Fault* e *Warning*, senza quelli nascosti dal firmware come «Mains not connected») e gli allarmi del BMS, se ce ne sono. Toccando un'illustrazione si apre la finestra dei dettagli della sua entità principale. Toccando un valore (potenze, tensioni, correnti, temperature, stati e le righe del pannello della carica) si apre la stessa finestra dei dettagli, sopra la plancia, con il grafico della sua entità: non si cambia pagina. Nei valori che ne combinano più di una, come «312 V · 6,9 A», ogni grandezza si tocca da sola e apre la sua entità (qui la tensione o la corrente); i separatori e le parole fisse non si toccano. Il totale FV, che è una somma, non apre nulla.

## Installazione

La card è un solo file JavaScript, senza dipendenze e senza compilazione: `dist/solar-combo-card.js`. Lo stesso file contiene anche la Solar Combo BMS Card: installandolo si hanno tutte e due.

### Con il Marketplace (HACS)

Nelle versioni recenti di Home Assistant il menù **HACS** si chiama **Marketplace**: se il tuo ha ancora il vecchio nome, i passi sono gli stessi.

1. Apri **Marketplace** (prima **HACS**), menu **⋮** in alto a destra → **Archivi digitali personalizzati**.
2. In **Archivio digitale** incolla `https://github.com/deltamike66/solar-combo-card`, come **Tipo** scegli **Dashboard** e premi **Aggiungi**.
3. Cerca **Solar Combo Card** nel Marketplace, aprila e premi **Scarica**: la risorsa viene aggiunta da sola.
4. Ricarica la pagina del browser.

Gli aggiornamenti compaiono nel Marketplace a ogni nuova release del repository.

### A mano

1. Copia `dist/solar-combo-card.js` in `/config/www/solar-combo-card.js` (crea la cartella `www` se non c'è; dopo averla creata riavvia Home Assistant).
2. Dichiara la risorsa in `configuration.yaml` e riavvia Home Assistant:

   ```yaml
   lovelace:
     resource_mode: yaml
     resources:
       - url: /local/solar-combo-card.js
         type: module
   ```

   Senza `resource_mode: yaml` la lista `resources:` viene ignorata. Con `resource_mode: yaml` **tutte** le risorse si leggono da questa lista: se ne avevi già altre (per esempio card installate dal Marketplace), vanno elencate anche loro.
   Nelle versioni con la Modalità avanzata (fino alla 2026.5) c'era anche la pagina **Impostazioni → Dashboard → ⋮ → Risorse → Aggiungi risorsa** (URL `/local/solar-combo-card.js`, tipo **Modulo JavaScript**), visibile solo con la Modalità avanzata attiva nel profilo.
3. Ricarica la pagina del browser. Dopo un aggiornamento del file, svuota la cache o aggiungi la versione all'URL della risorsa (per esempio `/local/solar-combo-card.js?v=0.14.0`).

## Configurazione

```yaml
type: custom:solar-combo-card
title: Solar Combo          # facoltativo
prefix: solar_combo         # facoltativo: prefisso degli entity_id
inverter: smg_ii            # facoltativo: nome dell'inverter nelle sue entità
show_daily: true            # facoltativo: false nasconde la fascia dell'energia del giorno
show_charge: true           # facoltativo: false nasconde sempre il pannello della gestione carica
threshold: 10               # facoltativo: soglia in W sotto cui flussi e indicatori sono spenti
flow_scale: 500             # facoltativo: fondo scala della velocità dei flussi, in W
flow_max_speed: 6           # facoltativo: velocità massima dei flussi (multiplo di quella di partenza)
entities:                   # facoltativo: sostituisce le singole entità
  load_power: sensor.solar_combo_smg_ii_output_active_power
  charger_relay: switch.solar_combo_caricabatteria        # facoltativo: relè del caricabatterie (on = acceso)
  grid_power: sensor.presa_caricabatterie_potenza         # facoltativo: potenza presa dalla rete (W)
  exhaust_fan: switch.locale_inverter_estrattore_d_aria   # facoltativo: estrattore d'aria del locale
  smoke_sensor: binary_sensor.locale_inverter_fumo        # facoltativo: sensore di fumo del locale (on = fumo)
```

Gli entity_id predefiniti sono quelli che Home Assistant crea per il dispositivo ESPHome `solar-combo`.

> **Non usi il firmware solar-combo?** Le card funzionano con entità di qualsiasi integrazione (altri firmware ESPHome, Solarman, integrazioni dell'inverter o del BMS, sensori template...). Vedi **[Usare le card senza il firmware solar-combo](#usare-le-card-senza-il-firmware-solar-combo)**: che entità servono, con quali unità e segni, ed esempi completi.

- Se hai rinominato il dispositivo, cambia `prefix`.
- Le entità dell'inverter contengono il suo nome (`inv_name: SMG-II` nel firmware, quindi `smg_ii`). Se cambi inverter e quindi `inv_name`, basta impostare `inverter` con il nuovo nome in minuscolo, con `_` al posto di spazi e trattini.
- Se hai rinominato una sola entità, mettila sotto `entities`.

| Chiave | Entità predefinita (`{p}` = prefisso, `{inv}` = inverter) |
|---|---|
| `pv1_power`, `pv1_voltage`, `pv1_current` | `sensor.{p}_{inv}_pv1_power`, `_voltage`, `_current` |
| `pv2_power`, `pv2_voltage`, `pv2_current` | `sensor.{p}_{inv}_pv2_power`, `_voltage`, `_current` |
| `pv_power` | `sensor.{p}_{inv}_pv1_2_power` (potenza FV totale dell'inverter) |
| `inverter_mode` | `sensor.{p}_{inv}_operation_mode` |
| `inverter_temp` | `sensor.{p}_{inv}_temperature` |
| `room_temp` | `sensor.{p}_temperatura_locale_inverter` (sonda DS18B20 del locale) |
| `load_power` | `sensor.{p}_{inv}_output_active_power` |
| `load_voltage` | `sensor.{p}_{inv}_output_effective_voltage` |
| `battery_soc` | `sensor.{p}_bms_state_of_charge` |
| `battery_power` | `sensor.{p}_bms_potenza` (positiva in carica) |
| `battery_voltage`, `battery_current` | `sensor.{p}_bms_tensione_totale`, `sensor.{p}_bms_corrente` |
| `cell_min`, `cell_max`, `cell_delta` | `sensor.{p}_bms_cella_minima`, `_cella_massima`, `_delta_celle` |
| `bms_alarms` | `sensor.{p}_bms_allarmi` |
| `inverter_fault`, `inverter_warning` | `sensor.{p}_{inv}_fault`, `_warning` |
| `charger_relay` | `switch.{p}_caricabatteria` (`on` = acceso): il relè del caricabatterie. Con un altro relè o una presa smart indicalo sotto `entities`; `charger_switch`, il nome delle versioni precedenti, è ancora accettato |
| `charger_power`, `charger_voltage`, `charger_current` | nessuna (facoltative): potenza data alla batteria, tensione e corrente d'uscita del caricabatterie. Se manca la potenza ma ci sono tensione e corrente, si calcola tensione × corrente |
| `grid_power` | `sensor.{p}_caricabatteria_potenza_dalla_rete`: potenza presa dalla rete dal caricabatterie, stimata dal package `solar_combo_energia.yaml` (se il package non c'è, sotto il traliccio non si scrive nulla). Si può sostituire con una misura vera, per esempio da una presa smart |
| `grid_voltage` | nessuna (facoltativa): tensione della rete che entra nel caricabatterie |
| `charge_auto` | `switch.{p}_gestione_automatica_carica` (senza questa entità il pannello della carica non compare) |
| `charge_state` | `sensor.{p}_stato_gestione_carica` |
| `inverter_grid_power`, `inverter_grid_voltage` | `sensor.{p}_{inv}_mains_power`, `_ac_mains_voltage` (rete all'ingresso AC dell'inverter) |
| `charge_start`, `charge_stop` | `number.{p}_carica_avvio_sotto_cella_min`, `_carica_stop_sopra_cella_min` |
| `charge_confirm`, `charge_min_ah` | `number.{p}_carica_conferma_avvio`, `_carica_ah_minimi` |
| `charge_voltage` | `number.{p}_carica_tensione_caricabatteria` (la riga «Caricabatteria» del pannello) |
| `charged_ah` | `sensor.{p}_carica_ah_caricati` |
| `cell_max_charge`, `cell_max_protection` | `sensor.{p}_soglia_cella_max_carica`, `_soglia_cella_max_protezione` |
| `energy_pv`, `energy_load` | `sensor.{p}_fv_giorno`, `_casa_giorno` (kWh del giorno, dal package `solar_combo_energia.yaml`) |
| `energy_grid`, `energy_battery_in` | `sensor.{p}_rete_giorno`, `_batteria_carica_giorno` |
| `inverter_battery_power` | nessuna: se la imposti (positiva verso la batteria) sostituisce il calcolo *BMS Potenza* − potenza del caricabatterie |
| `exhaust_fan` | nessuna: estrattore d'aria del locale inverter, un `switch` o un `fan` di Home Assistant (acceso = stato `on`). Senza questa chiave il ventilatore non compare |
| `smoke_sensor` | nessuna: sensore di fumo del locale inverter, un `binary_sensor` di Home Assistant (`on` = fumo, `off` = niente fumo). Senza questa chiave il sensore non compare |

Il SOC mostrato è quello del BMS, poco affidabile d'inverno: la logica di carica della centralina non lo usa.

## Solar Combo BMS Card

Card del pacco batterie con il JK-BMS (`type: custom:solar-combo-bms-card`). Riprende lo stile del display del BMS: schermo scuro e valori in verde.

![Anteprima della Solar Combo BMS Card](img/anteprima-bms.png)

- **In alto**: tensione e corrente del pacco, con le frecce e la scritta del verso: IN CARICA (frecce azzurre verso destra), IN SCARICA (frecce arancio verso sinistra) o A RIPOSO (frecce spente).
- **Al centro**: l'anello del SOC, verde, arancio sotto il 40% e rosso sotto il 20%. In carica ci gira sopra un tratto azzurro, in scarica uno arancio nel verso opposto. Accanto ci sono la capacità totale e quella residua in Ah.
- **Sotto**: cella massima e minima, con tra parentesi il numero della cella, poi Δ celle, la temperatura più alta delle sonde della batteria, la potenza in kW e i cicli. Ci sono anche gli allarmi («Nessuno» in verde, «Allarme» in rosso) e lo stato dei MOS di carica (CHG) e di scarica (DCH): ON in verde, OFF in rosso.
- **Tensione celle**: la griglia con la tensione di ogni cella, con la più alta in azzurro e la più bassa in rosso. Sopra la griglia ci sono la media, il bilanciamento (ON in azzurro, con la corrente) e tutte le temperature: MOS e sonde T1–T4.
- **In fondo**: il testo degli allarmi del BMS, se ce ne sono.

Toccando l'anello si apre la finestra dei dettagli del SOC. Toccando un valore o una cella si apre la finestra dei dettagli della sua entità (nei valori che ne combinano più di una, come le temperature o il bilanciamento, ogni grandezza apre la sua entità), senza cambiare pagina. Le voci con entità che non esistono vengono nascoste: per esempio il firmware solar-offgrid-c3 non ha capacità totale, stato dei MOS, bilanciamento e sonde T3–T4.

```yaml
type: custom:solar-combo-bms-card
title: JK-BMS               # facoltativo: testo in alto a sinistra ("" per nasconderlo)
prefix: solar_combo         # facoltativo: prefisso degli entity_id (solar_offgrid per il solar-offgrid-c3)
cells: 16                   # facoltativo: numero di celle; se manca si legge "BMS Numero Celle", altrimenti 16
cell_columns: 4             # facoltativo: colonne della griglia delle celle (1-8)
show_cells: true            # facoltativo: false nasconde la griglia delle celle
threshold: 0.5              # facoltativo: corrente in A sotto cui la batteria è "a riposo"
entities:                   # facoltativo: sostituisce le singole entità
  soc: sensor.solar_combo_bms_state_of_charge
  cell_1: sensor.solar_combo_bms_cella_1
```

| Chiave | Entità predefinita (`{p}` = prefisso) |
|---|---|
| `soc` | `sensor.{p}_bms_state_of_charge` |
| `voltage`, `current`, `power` | `sensor.{p}_bms_tensione_totale`, `_bms_corrente`, `_bms_potenza` |
| `capacity_total`, `capacity_remaining` | `sensor.{p}_bms_capacita_totale`, `_bms_capacita_residua` |
| `cell_min`, `cell_max`, `cell_avg`, `cell_delta` | `sensor.{p}_bms_cella_minima`, `_cella_massima`, `_media_celle`, `_delta_celle` |
| `temp_mos`, `temp_1` … `temp_4` | `sensor.{p}_bms_temperatura_mos`, `_temperatura_1` … `_temperatura_4` |
| `balancing`, `balancing_current` | `binary_sensor.{p}_bms_bilanciamento_attivo`, `sensor.{p}_bms_corrente_bilanciamento` |
| `charge_mos`, `discharge_mos` | `binary_sensor.{p}_bms_mos_carica_attivo`, `_bms_mos_scarica_attivo` |
| `cycles` | `sensor.{p}_bms_cicli_di_carica` |
| `alarms` | `sensor.{p}_bms_allarmi` |
| `cell_count` | `number.{p}_bms_numero_celle` |
| `cell_1` … `cell_32` | `sensor.{p}_bms_cella_1` … `_cella_32` (fino al numero di celle) |

Il nome dell'elemento non è `jk-bms-card`: quel nome è già usato da un'altra card del Marketplace (HACS), e le due si potrebbero installare insieme.

## Plancia «Solare»

Una plancia completa già pronta, costruita attorno alle due card di questo repository, per le entità del firmware solar-combo.

![Anteprima della plancia Solare, con dati finti](img/anteprima-plancia.png)

| Vista | Contenuto |
|---|---|
| **Oggi** | Solar Combo Card, potenze del momento, autosufficienza, autonomia della batteria, kWh e grafico del giorno. Guasti e allarmi compaiono in alto solo quando ci sono |
| **Energia** | barre giornaliere (30 giorni), mensili (12 mesi) e bimestrali (6 bimestri) di energia prodotta e prelevata dalla rete, più i totali |
| **Bolletta** | bimestre in corso, costo e risparmio, prelievo fra due date a scelta, confronto con le letture del contatore |
| **Batteria** | Solar Combo BMS Card, cella minima e massima con le soglie di carica, squilibrio, temperature, SOH e cicli |
| **Inverter** | le due stringhe a confronto, carico, consumo medio e di picco, temperature, estrattore, centralina |
| **Carica** | caricabatteria e gestione automatica (con richiesta di conferma), storico delle accensioni, soglie |

Gli interruttori del BMS e la priorità d'uscita dell'inverter non ci sono, di proposito: un tocco sbagliato può togliere corrente alla casa.

### Cosa serve

| File o card | Dove si trova | Dove va |
|---|---|---|
| Solar Combo Card 0.19.2 o successiva | Marketplace (HACS) | risorsa aggiunta dal Marketplace |
| [ApexCharts Card](https://github.com/RomRider/apexcharts-card) (provata la 3.2.0) | Marketplace (HACS) | risorsa aggiunta dal Marketplace |
| [`solar_combo_energia.yaml`](packages/solar_combo_energia.yaml) | cartella `packages` | `/config/packages/` |
| [`solar_combo_plancia.yaml`](packages/solar_combo_plancia.yaml) | cartella `packages` | `/config/packages/` |
| [`plancia_solare.yaml`](plancia/plancia_solare.yaml) | cartella `plancia` | si incolla nell'editor della plancia |

Provata con Home Assistant 2026.12.3 e dati simulati.

### Installazione della plancia

1. Installa o aggiorna le due card dal **Marketplace**, poi ricarica la pagina del browser.
2. Copia i due package in `/config/packages/`. Se non c'è già, aggiungi in `configuration.yaml`:

   ```yaml
   homeassistant:
     packages: !include_dir_named packages
   ```

3. In **Strumenti per sviluppatori** verifica la configurazione, poi **riavvia** Home Assistant: ricaricare i template non basta.
4. **Impostazioni → Plance → Aggiungi plancia → Nuova plancia da zero**, con il nome che vuoi (per esempio «Solare»).
5. Apri la plancia → matita → **⋮** → **Editor di configurazione testuale**, cancella tutto, incolla il contenuto di `plancia_solare.yaml` e salva.
6. Nella vista **Bolletta** scrivi il prezzo al kWh, IVA inclusa e senza quote fisse. Finché è 0, costo e risparmio non sono disponibili.

I nomi dei menu possono cambiare un po' da una versione all'altra di Home Assistant.

### Da sapere

- **Entità da adattare.** `switch.locale_inverter_estrattore_d_aria` non viene dal firmware: sostituiscilo con il tuo estrattore oppure togli le due voci (chiave `exhaust_fan` nella vista Oggi e riquadro nella vista Inverter). Senza il firmware solar-combo vanno sostituite tutte le entità `solar_combo_...`, nella plancia e nei package.
- **Storico.** I grafici a barre usano le statistiche a lungo termine di Home Assistant, quindi mostrano anche il passato. I riquadri «Bimestre in corso» contano invece da quando installi il package e si azzerano il 1° di gennaio, marzo, maggio, luglio, settembre e novembre.
- **Il prelievo dalla rete è una stima** se il caricabatterie non ha misure: da solo non basta a contestare una bolletta.

### Verifica con il contatore

Vale se sotto il contatore del gestore c'è solo l'impianto (caricabatterie ed eventuale ingresso AC dell'inverter): altri carichi non vengono contati.

1. Nella vista **Bolletta** scrivi la lettura attuale del contatore (A1+A2+A3 se è a fasce) e premi **Avvia confronto**.
2. Dopo almeno 50 kWh prelevati scrivi la nuova lettura. Compaiono lo scarto della stima e il rendimento suggerito; sotto i 50 kWh l'arrotondamento del display pesa troppo e i due valori restano non disponibili.
3. Riporta il rendimento in `solar_combo_energia.yaml` (`set rendimento`) **e** in `solar_combo_plancia.yaml` (`in_uso`), ricarica i template e premi di nuovo **Avvia confronto**. La correzione vale da quel momento: lo storico non cambia.

Per una bolletta usa il **calendario** della stessa vista con le date di lettura: il numero dopo **Σ** è il totale del periodo, con il primo e l'ultimo giorno compresi.

## Usare le card senza il firmware solar-combo

Le card leggono semplicemente degli stati di Home Assistant: non importa da quale integrazione arrivano. Non avendo il firmware solar-combo, che non è pubblico, indica tu sotto `entities` l'entity_id di ogni dato. Le chiavi che non indichi restano su quelle predefinite del firmware (`sensor.solar_combo_...`) e, se nel tuo Home Assistant non esistono, la card le tratta come mancanti.

### Trovare gli entity_id

- **Impostazioni → Dispositivi e servizi → Entità**: cerca per nome e apri l'entità; l'entity_id è in **⚙ Impostazioni → ID entità**.
- **Strumenti per sviluppatori → Stati**: mostra per ogni entità lo stato attuale e gli attributi, compresa `unit_of_measurement`. Qui controlli subito unità e segno (per esempio se la potenza della batteria è positiva o negativa mentre carica).

### Regole che valgono per tutte le card

1. **Unità fisse, nessuna conversione.** La card prende il numero dello stato così com'è e **non guarda `unit_of_measurement`**. Un sensore in kW verrebbe letto come W (1,2 kW diventa 1,2 W). Le unità attese sono:

   | Grandezza | Unità |
   |---|---|
   | potenze | **W** |
   | tensioni (anche delle celle) | **V** |
   | Δ celle | **mV** |
   | correnti | **A** |
   | temperature | **°C** |
   | SOC | **%** (0–100) |
   | energia del giorno | **kWh** |
   | capacità | **Ah** |

   Se la tua integrazione usa un'altra unità, crea un sensore template che converte (vedi [sotto](#sensori-template-per-convertire-unità-e-segni)).

2. **Segni.**

   | Chiave | Positivo quando… |
   |---|---|
   | `battery_power` (Solar Combo), `power` e `current` (BMS Card) | la batteria **si carica** (negativo in scarica) |
   | `inverter_battery_power` | l'energia va **dall'inverter alla batteria** |
   | `load_power`, `pv1_power`, `pv2_power`, `pv_power`, `grid_power`, `inverter_grid_power`, `charger_power` | sempre positivo nel verso normale (dalla sorgente verso il carico) |

   Se la tua batteria è negativa in carica, inverti il segno con un template.

3. **Stati on/off.** Interruttori e sensori binari valgono `on`/`off`: vanno bene `switch`, `binary_sensor`, `input_boolean`, `light`, `fan`. Per il caricabatterie usa `charger_relay` (`on` = acceso, predefinita `switch.{p}_caricabatteria`).
4. **Testi.** `inverter_mode` e `charge_state` si mostrano così come sono, qualunque testo sia. Per `inverter_fault`, `inverter_warning`, `bms_alarms` e `alarms` un testo vuoto, `unknown` o `unavailable` vuol dire «nessun allarme»; qualsiasi altro testo viene mostrato come allarme.
5. **Entità mancanti.** Se una chiave punta a un'entità che non esiste, al posto del valore compare «—» e il flusso relativo resta fermo; la card non dà errori. Per dire esplicitamente che un dato non c'è scrivi `null`: per esempio `inverter_grid_power: null` toglie la linea rete → inverter. Alcune parti spariscono da sole se mancano le loro entità: la fascia «Oggi», l'estrattore (`exhaust_fan`) e, nella BMS Card, capacità, MOS, bilanciamento, sonde di temperatura, media celle e le altre voci della parte bassa.

### Solar Combo Card: cosa serve per ogni chiave

Per uno schema che funziona bastano le chiavi **indispensabili**; le altre aggiungono testi e dettagli.

| Chiave | Tipo di entità | Unità | Note |
|---|---|---|---|
| `pv1_power`, `pv2_power` | sensor | W | **indispensabili** (con una sola stringa, `pv2_power: null`: PV2 mostra «—») |
| `pv1_voltage`, `pv1_current`, `pv2_voltage`, `pv2_current` | sensor | V, A | testo sotto ogni stringa |
| `pv_power` | sensor | W | totale FV nel riquadro sotto le stringhe; se manca (o `null`) il totale è la somma di `pv1_power` e `pv2_power` |
| `load_power` | sensor | W | **indispensabile**: potenza erogata in casa dall'inverter |
| `load_voltage` | sensor | V | tensione d'uscita |
| `battery_power` | sensor | W | **indispensabile**, positiva in carica |
| `battery_soc` | sensor | % | riempimento della batteria |
| `battery_voltage`, `battery_current` | sensor | V, A | |
| `cell_min`, `cell_max` | sensor | V | tensione della cella più bassa e più alta |
| `cell_delta` | sensor | **mV** | |
| `inverter_mode` | sensor (testo) | — | stato dell'inverter, mostrato com'è |
| `inverter_temp`, `room_temp` | sensor | °C | temperatura dell'inverter e del locale |
| `inverter_fault`, `inverter_warning`, `bms_alarms` | sensor (testo) | — | in fondo alla card; vuoto = nessuno |
| `charger_relay` | switch / light / fan / input_boolean | — | **indispensabile**: `on` = caricabatterie acceso (relè chiuso, LED verde, flussi che si muovono), `off` = spento. Predefinita `switch.{p}_caricabatteria` |
| `charger_power` | sensor | W | facoltativa: potenza data alla batteria dal caricabatterie; se manca ma ci sono tensione e corrente, tensione × corrente; si toglie da `battery_power` per avere il flusso inverter ↔ batteria |
| `charger_voltage`, `charger_current` | sensor | V, A | facoltative: uscita del caricabatterie, scritte sotto la potenza |
| `grid_power`, `grid_voltage` | sensor | W, V | facoltative: rete che entra nel caricabatterie, per esempio da una presa smart con misura (`grid_power` per default è la stima del package) |
| `inverter_grid_power`, `inverter_grid_voltage` | sensor | W, V | rete all'ingresso AC dell'inverter; `null` se non c'è |
| `inverter_battery_power` | sensor | W | facoltativa, positiva verso la batteria: sostituisce il calcolo `battery_power` − `charger_power` |
| `energy_pv`, `energy_load`, `energy_grid`, `energy_battery_in` | sensor | kWh | fascia «Oggi», vedi [sotto](#fascia-oggi-senza-il-package) |
| `exhaust_fan` | switch / fan | — | estrattore del locale, facoltativo |
| `smoke_sensor` | binary_sensor | — | sensore di fumo del locale, facoltativo; `on` = fumo |
| `charge_auto`, `charge_state` e le altre chiavi `charge_*`, `charged_ah`, `cell_max_*` | — | — | gestione automatica della carica del firmware solar-combo: senza l'entità `charge_auto` il pannello non compare |

**Come si calcola il flusso inverter ↔ batteria.** Se c'è `inverter_battery_power` si usa quella. Altrimenti è `battery_power` − `charger_power`: il caricabatterie carica la batteria direttamente sul bus DC, quindi la sua parte non passa dall'inverter. Con il relè acceso e senza la potenza del caricabatterie si stima come FV − casa; con il relè spento è semplicemente `battery_power`.

Esempio con entità di un'altra integrazione (inverter con una sola stringa, caricabatterie acceso da un relè):

```yaml
type: custom:solar-combo-card
title: Impianto
show_daily: false             # oppure indica le quattro energy_* (vedi sotto)
entities:
  pv1_power: sensor.inverter_pv_power
  pv1_voltage: sensor.inverter_pv_voltage
  pv1_current: sensor.inverter_pv_current
  pv2_power: null
  pv2_voltage: null
  pv2_current: null
  inverter_mode: sensor.inverter_device_mode
  inverter_temp: sensor.inverter_temperature
  room_temp: null
  load_power: sensor.inverter_load_power
  load_voltage: sensor.inverter_output_voltage
  battery_soc: sensor.batteria_soc
  battery_power: sensor.batteria_potenza            # W, positiva in carica
  battery_voltage: sensor.batteria_tensione
  battery_current: sensor.batteria_corrente
  cell_min: sensor.batteria_cella_min
  cell_max: sensor.batteria_cella_max
  cell_delta: sensor.batteria_delta_celle_mv        # mV
  inverter_fault: sensor.inverter_fault
  inverter_warning: sensor.inverter_warning
  bms_alarms: sensor.batteria_allarmi
  # caricabatterie acceso da un relè; le misure sono facoltative
  charger_relay: switch.rele_caricabatterie
  grid_power: sensor.presa_caricabatterie_potenza   # W
  grid_voltage: sensor.presa_caricabatterie_tensione   # V
  # rete collegata all'ingresso AC dell'inverter
  inverter_grid_power: sensor.inverter_grid_power
  inverter_grid_voltage: sensor.inverter_grid_voltage
```

Il pannello della gestione carica non compare, perché manca l'entità `charge_auto`. Senza nessuna misura del caricabatterie (solo il relè) i flussi si muovono alla velocità minima con il relè acceso e il flusso inverter ↔ batteria si stima come FV − casa.

### Solar Combo BMS Card: cosa serve per ogni chiave

Funziona con qualsiasi BMS (JK, Daly, JBD, Seplos, Pylontech...), purché i valori arrivino in Home Assistant come entità separate.

| Chiave | Tipo di entità | Unità | Note |
|---|---|---|---|
| `soc` | sensor | % | **indispensabile**: l'anello |
| `voltage`, `current` | sensor | V, A | **indispensabili**; la corrente è **positiva in carica** e decide IN CARICA / IN SCARICA / A RIPOSO (soglia `threshold`, 0,5 A) |
| `power` | sensor | **W** | positiva in carica; la card la mostra in kW |
| `cell_1` … `cell_32` | sensor | V | tensione di ogni cella; la griglia mostra le prime `cells` |
| `cell_min`, `cell_max`, `cell_avg` | sensor | V | il numero della cella min/max lo trova la card dalla griglia |
| `cell_delta` | sensor | **mV** | |
| `capacity_total`, `capacity_remaining` | sensor | Ah | se mancano spariscono |
| `temp_mos`, `temp_1` … `temp_4` | sensor | °C | quelle che mancano non compaiono |
| `balancing` | binary_sensor / switch | — | `on` = bilanciamento in corso |
| `balancing_current` | sensor | A | |
| `charge_mos`, `discharge_mos` | binary_sensor / switch | — | `on` = MOS chiuso (ON in verde) |
| `cycles` | sensor | — | cicli di carica |
| `alarms` | sensor (testo) | — | vuoto = nessun allarme |
| `cell_count` | sensor / number | — | numero di celle, se non imposti `cells` |

Con un BMS diverso conviene impostare sempre `cells`: senza `cells` e senza `cell_count` la card mostra 16 celle.

```yaml
type: custom:solar-combo-bms-card
title: Batteria
cells: 8
cell_columns: 4
entities:
  soc: sensor.bms_soc
  voltage: sensor.bms_voltage
  current: sensor.bms_current          # A, positiva in carica
  power: sensor.bms_power              # W, positiva in carica
  capacity_total: sensor.bms_capacity
  capacity_remaining: sensor.bms_remaining_capacity
  cell_min: sensor.bms_min_cell_voltage
  cell_max: sensor.bms_max_cell_voltage
  cell_avg: sensor.bms_average_cell_voltage
  cell_delta: sensor.bms_delta_mv      # mV
  temp_mos: sensor.bms_mos_temperature
  temp_1: sensor.bms_temperature_1
  temp_2: sensor.bms_temperature_2
  temp_3: null
  temp_4: null
  balancing: binary_sensor.bms_balancing
  balancing_current: sensor.bms_balancing_current
  charge_mos: binary_sensor.bms_charging
  discharge_mos: binary_sensor.bms_discharging
  cycles: sensor.bms_cycles
  alarms: sensor.bms_errors
  cell_1: sensor.bms_cell_voltage_1
  cell_2: sensor.bms_cell_voltage_2
  cell_3: sensor.bms_cell_voltage_3
  cell_4: sensor.bms_cell_voltage_4
  cell_5: sensor.bms_cell_voltage_5
  cell_6: sensor.bms_cell_voltage_6
  cell_7: sensor.bms_cell_voltage_7
  cell_8: sensor.bms_cell_voltage_8
```

Se il tuo dispositivo ESPHome segue lo stesso schema di nomi del firmware solar-combo (`sensor.<dispositivo>_bms_cella_1` ...), basta `prefix: <dispositivo>` senza elencare le entità.

### Sensori template per convertire unità e segni

Si creano in `configuration.yaml` (o in un package) e poi si indicano nella card al posto dell'entità originale. Oppure dall'interfaccia: **Impostazioni → Dispositivi e servizi → Aiutanti → Crea aiutante → Template → Sensore**.

```yaml
template:
  - sensor:
      # kW -> W
      - name: "Batteria potenza W"
        unique_id: batteria_potenza_w
        unit_of_measurement: "W"
        device_class: power
        state_class: measurement
        availability: "{{ has_value('sensor.batteria_potenza_kw') }}"
        state: "{{ (states('sensor.batteria_potenza_kw') | float * 1000) | round(0) }}"

      # segno invertito: la tua batteria è negativa in carica
      - name: "Batteria potenza carica positiva"
        unique_id: batteria_potenza_carica_positiva
        unit_of_measurement: "W"
        device_class: power
        state_class: measurement
        availability: "{{ has_value('sensor.batteria_potenza') }}"
        state: "{{ 0 - states('sensor.batteria_potenza') | float }}"

      # Δ celle in V -> mV
      - name: "Batteria delta celle mV"
        unique_id: batteria_delta_celle_mv
        unit_of_measurement: "mV"
        state_class: measurement
        availability: "{{ has_value('sensor.batteria_delta_celle') }}"
        state: "{{ (states('sensor.batteria_delta_celle') | float * 1000) | round(0) }}"

      # potenza della batteria da tensione × corrente, se l'integrazione non la dà
      - name: "Batteria potenza calcolata"
        unique_id: batteria_potenza_calcolata
        unit_of_measurement: "W"
        device_class: power
        state_class: measurement
        availability: "{{ has_value('sensor.batteria_tensione') and has_value('sensor.batteria_corrente') }}"
        state: "{{ (states('sensor.batteria_tensione') | float * states('sensor.batteria_corrente') | float) | round(0) }}"
```

Allo stesso modo si ottengono `cell_min`, `cell_max` e `cell_delta` dalle singole celle, se il BMS non li fornisce:

```yaml
template:
  - sensor:
      - name: "Batteria cella min"
        unique_id: batteria_cella_min
        unit_of_measurement: "V"
        device_class: voltage
        state_class: measurement
        state: >-
          {{ expand('sensor.bms_cell_voltage_1', 'sensor.bms_cell_voltage_2',
                    'sensor.bms_cell_voltage_3', 'sensor.bms_cell_voltage_4')
             | map(attribute='state') | map('float', none) | reject('none') | min }}
```

(per la massima `max` al posto di `min`; per il Δ in mV la differenza fra le due × 1000).

### Fascia «Oggi» senza il package

La fascia legge quattro sensori di **energia del giorno in kWh, che si azzerano a mezzanotte**: `energy_pv`, `energy_load`, `energy_grid`, `energy_battery_in`. Ogni riquadro compare solo se la sua entità esiste.

- Se la tua integrazione ha già contatori giornalieri (molti inverter danno «produzione di oggi», «consumo di oggi»...), indicali direttamente sotto `entities`, controllando che siano in kWh.
- Altrimenti prendi come modello il package [`packages/solar_combo_energia.yaml`](https://github.com/deltamike66/solar-combo-card/blob/main/packages/solar_combo_energia.yaml) di questo repository: un sensore `integration` trasforma la potenza (W) in energia (kWh), un `utility_meter` con `cycle: daily` la azzera ogni giorno. Basta sostituire le entità `sensor.solar_combo_...` con le tue e cambiare nomi e `unique_id`. Nel package «Dalla rete» con il caricabatterie a contattore senza misure è una stima (BMS Potenza − (FV − casa), diviso per il rendimento 0,95).

```yaml
sensor:
  - platform: integration
    name: "Energia FV"
    unique_id: energia_fv
    source: sensor.inverter_pv_power     # W
    unit_prefix: k
    unit_time: h
    method: left
    round: 3
    max_sub_interval: {minutes: 1}

utility_meter:
  fv_giorno:
    name: "FV giorno"
    unique_id: fv_giorno
    source: sensor.energia_fv
    cycle: daily
```

e nella card `energy_pv: sensor.fv_giorno`. Per «In batteria» integra solo la parte positiva della potenza della batteria (un template con `max(potenza, 0)`, come nel package).
