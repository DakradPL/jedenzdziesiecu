/*
 * Baza pytań. Każda linia to: pytanie | odpowiedź.
 * Linia zaczynająca się od # rozpoczyna nową kategorię.
 */
(function (root) {
  'use strict';

  const TEKST = `
# Geografia
Jak nazywa się stolica Australii? | Canberra
Jak nazywa się stolica Kanady? | Ottawa
Jaka rzeka przepływa przez Paryż? | Sekwana
Jaki jest najwyższy szczyt Polski? | Rysy
Jaki jest najwyższy szczyt Bieszczadów po polskiej stronie? | Tarnica
Nad jaką rzeką leży Poznań? | Warta
Jak nazywa się największe jezioro w Polsce? | Śniardwy
Jak nazywa się najgłębsze jezioro w Polsce? | Hańcza
Jakie miasto jest stolicą Islandii? | Reykjavík
Jakie miasto jest stolicą Portugalii? | Lizbona
Jak nazywa się najgłębsze jezioro świata? | Bajkał
Jaka cieśnina oddziela Europę od Afryki? | Cieśnina Gibraltarska
W jakim państwie leży Machu Picchu? | Peru
Jaki ocean jest największy na Ziemi? | Ocean Spokojny (Pacyfik)
Jak nazywa się stolica Norwegii? | Oslo
Które województwo ma stolicę w Olsztynie? | Warmińsko-mazurskie
Jak nazywa się najwyższy szczyt Afryki? | Kilimandżaro (Kibo)
Nad jakim morzem leży Odessa? | Nad Morzem Czarnym
Jak nazywa się stolica Turcji? | Ankara
Jaki kraj ma na fladze czerwony liść klonu? | Kanada
W jakim mieście stoi Atomium? | Bruksela
Do jakiego państwa należy Grenlandia jako terytorium autonomiczne? | Dania
Jaka jest stolica Słowenii? | Lublana
Jaka pustynia zajmuje znaczną część Mongolii i północnych Chin? | Gobi
Nad jaką rzeką leży Kair? | Nil
Jak nazywa się stolica Nowej Zelandii? | Wellington
Jakie miasto jest siedzibą władz województwa podkarpackiego? | Rzeszów
W jakich górach leży Śnieżka? | W Karkonoszach (Sudety)
Z iloma państwami Polska graniczy na lądzie? | Z siedmioma
Jaka rzeka jest najdłuższa w Polsce? | Wisła
Jaka jest stolica Maroka? | Rabat
Jaki półwysep zajmują Hiszpania i Portugalia? | Iberyjski
W jakim państwie leży miasto Petra wykute w skale? | Jordania
Jaki kanał łączy Morze Śródziemne z Morzem Czerwonym? | Kanał Sueski
Jaka jest stolica Brazylii? | Brasília
Jakie państwo jest najmniejsze na świecie pod względem powierzchni? | Watykan
Jakie miasto nad Bosforem leży na dwóch kontynentach? | Stambuł
Jaka jest stolica Finlandii? | Helsinki
W którym polskim mieście stoi pomnik Neptuna na Długim Targu? | W Gdańsku
Jakie morze oblewa Chorwację? | Morze Adriatyckie

# Historia
W którym roku odbył się chrzest Polski? | 966
W którym roku rozegrała się bitwa pod Grunwaldem? | 1410
Kto był pierwszym koronowanym królem Polski? | Bolesław Chrobry
W którym roku uchwalono Konstytucję 3 maja? | 1791
Który król Polski dowodził odsieczą wiedeńską? | Jan III Sobieski
Kto był ostatnim królem Polski? | Stanisław August Poniatowski
W którym roku wybuchło powstanie warszawskie? | 1944
W którym roku wybuchło powstanie styczniowe? | 1863
W którym roku wybuchło powstanie listopadowe? | 1830
Kto stanął na czele insurekcji w 1794 roku? | Tadeusz Kościuszko
Jak nazywała się żona Mieszka I, księżniczka czeska? | Dobrawa (Dąbrówka)
Który król „zastał Polskę drewnianą, a zostawił murowaną”? | Kazimierz Wielki
W którym roku Krzysztof Kolumb dopłynął do Ameryki? | 1492
W którym roku zburzono Bastylię? | 1789
Na jakiej wyspie zmarł Napoleon Bonaparte? | Wyspa Świętej Heleny
Kto był pierwszym prezydentem Stanów Zjednoczonych? | George Washington
W którym roku upadł mur berliński? | 1989
Kto był pierwszym cesarzem rzymskim? | Oktawian August
Kto był pierwszym prezydentem Polski, wybranym w 1922 roku? | Gabriel Narutowicz
Jaką nazwę nosiła unia polsko-litewska z 1569 roku? | Unia lubelska
Ile było rozbiorów Polski? | Trzy
Jakie trzy państwa dokonały rozbiorów Polski? | Rosja, Prusy i Austria
W którym roku Polska wstąpiła do Unii Europejskiej? | 2004
W którym roku Polska wstąpiła do NATO? | 1999
W którym roku Karol Wojtyła został papieżem? | 1978
Jaki wulkan zniszczył Pompeje? | Wezuwiusz
W którym roku zaczęła się pierwsza wojna światowa? | 1914
Jak nazywał się faraon, którego grobowiec odkrył Howard Carter w 1922 roku? | Tutanchamon
Z jakiej dynastii pochodził Zygmunt Stary? | Z Jagiellonów
Kto złamał szyfr Enigmy razem z Różyckim i Zygalskim? | Marian Rejewski
Jaki klasztor bezskutecznie oblegali Szwedzi podczas potopu w 1655 roku? | Jasna Góra (Częstochowa)
W którym roku doszło do zamachu na Jana Pawła II na placu Świętego Piotra? | 1981
Jak nazywał się wódz Hunów zwany „biczem Bożym”? | Attyla
Kto w starożytności dowodził przemarszem słoni przez Alpy? | Hannibal
Jaka królowa Francji zginęła na gilotynie w 1793 roku? | Maria Antonina
Do jakiego miasta przeniósł stolicę z Krakowa Zygmunt III Waza? | Do Warszawy
Jaki statek zatonął w kwietniu 1912 roku po zderzeniu z górą lodową? | Titanic
Kto napisał 95 tez ogłoszonych w Wittenberdze? | Marcin Luter

# Literatura
Kto napisał „Lalkę”? | Bolesław Prus
Kto napisał „Quo vadis”? | Henryk Sienkiewicz
Jak miał na imię główny bohater „Lalki” o nazwisku Wokulski? | Stanisław
Za jaką powieść Władysław Reymont otrzymał Nagrodę Nobla? | „Chłopi”
Kto napisał „Pana Tadeusza”? | Adam Mickiewicz
Kto napisał „Balladynę”? | Juliusz Słowacki
Kto napisał „Zemstę”? | Aleksander Fredro
Kto napisał „Wesele”, dramat z 1901 roku? | Stanisław Wyspiański
Która polska pisarka otrzymała Nagrodę Nobla za rok 2018? | Olga Tokarczuk
Która polska poetka otrzymała Nagrodę Nobla w 1996 roku? | Wisława Szymborska
Kto napisał „Solaris”? | Stanisław Lem
Kto stworzył postać wiedźmina Geralta? | Andrzej Sapkowski
Kto napisał „Hamleta”? | William Shakespeare
Kto napisał „Zbrodnię i karę”? | Fiodor Dostojewski
Kto napisał „Mistrza i Małgorzatę”? | Michaił Bułhakow
Kto napisał „Małego Księcia”? | Antoine de Saint-Exupéry
Jak nazywa się giermek Don Kichota? | Sancho Pansa
Kto stworzył postać Sherlocka Holmesa? | Arthur Conan Doyle
Jak nazywa się belgijski detektyw z powieści Agathy Christie? | Hercules Poirot
Kto napisał „Władcę Pierścieni”? | J.R.R. Tolkien
Kto napisał „Rok 1984”? | George Orwell
Kto napisał „Ferdydurke”? | Witold Gombrowicz
Jaki tytuł nosi pierwsza część „Trylogii” Sienkiewicza? | „Ogniem i mieczem”
Kto napisał „Akademię Pana Kleksa”? | Jan Brzechwa
Kto napisał „Lokomotywę”? | Julian Tuwim
Jak nazywał się koń Don Kichota? | Rosynant
Kto napisał „Boską komedię”? | Dante Alighieri
Kto jest autorem „Odysei”? | Homer
Jak nazywa się szkoła magii, do której uczęszcza Harry Potter? | Hogwart
Kto napisał „Dzieci z Bullerbyn”? | Astrid Lindgren
Kto napisał „Medaliony”? | Zofia Nałkowska
Kto napisał „Przedwiośnie”? | Stefan Żeromski
Kto napisał „Nad Niemnem”? | Eliza Orzeszkowa
Kto napisał „Proces”, którego bohaterem jest Józef K.? | Franz Kafka
Jak miał na imię chłopiec, który nie chciał dorosnąć, z książki J.M. Barriego? | Piotruś Pan
Jak nazywa się osioł z „Kubusia Puchatka”? | Kłapouchy

# Biologia
Jaki jest największy żyjący ssak? | Płetwal błękitny
Ile nóg ma pająk? | Osiem
Jaki narząd wytwarza insulinę? | Trzustka
Jaki jest największy narząd człowieka? | Skóra
Jak nazywa się zielony barwnik roślin? | Chlorofil
Ile serc ma ośmiornica? | Trzy
Jakie zwierzę jest najszybsze na lądzie? | Gepard
Jak nazywa się najdłuższa kość człowieka? | Kość udowa
Jaki ssak potrafi aktywnie latać? | Nietoperz
Które drzewo rodzi żołędzie? | Dąb
Jak nazywa się samica konia? | Klacz
Jak nazywa się samica lisa? | Lisica
Jaką grupę krwi ma uniwersalny dawca krwinek czerwonych? | 0 Rh minus
Jaki kwas znajduje się w żołądku człowieka? | Kwas solny
Jak nazywa się nauka o ptakach? | Ornitologia
Jak nazywa się nauka o owadach? | Entomologia
Jaki ptak jest największy na świecie? | Struś
Jakiej witaminy dostarcza skórze słońce? | Witaminy D
Jakie zwierzę buduje żeremia? | Bóbr
Czym żywi się koala? | Liśćmi eukaliptusa
Ile zębów stałych ma dorosły człowiek z kompletem zębów mądrości? | 32
Jakiego gazu potrzebują rośliny do fotosyntezy? | Dwutlenku węgla
Jak nazywa się młode owcy? | Jagnię
Które drzewo iglaste w Polsce zrzuca igły na zimę? | Modrzew
Jaki narząd produkuje żółć? | Wątroba
Jakie zwierzę jest symbolem Białowieskiego Parku Narodowego? | Żubr
Jak nazywa się choroba wywołana niedoborem witaminy C? | Szkorbut
Jaka część oka nadaje mu kolor? | Tęczówka
Jakim zwierzęciem jest orka: rybą czy ssakiem? | Ssakiem
Jak nazywa się przemiana gąsienicy w motyla? | Metamorfoza (przeobrażenie)
Ile żołądków, czyli komór żołądka, ma krowa? | Cztery
Gdzie w ciele człowieka znajduje się strzemiączko? | W uchu
Jak nazywa się legowisko, w którym zimuje niedźwiedź? | Gawra

# Fizyka i chemia
Jaki symbol chemiczny ma złoto? | Au
Jaki symbol chemiczny ma żelazo? | Fe
Jaki pierwiastek ma liczbę atomową 1? | Wodór
Jaki gaz stanowi większość powietrza? | Azot
W jakiej jednostce mierzy się siłę? | W niutonach
W jakiej jednostce mierzy się opór elektryczny? | W omach
W jakiej jednostce mierzy się moc? | W watach
Jaki metal jest płynny w temperaturze pokojowej? | Rtęć
Jaki wzór chemiczny ma sól kuchenna? | NaCl
Kto sformułował teorię względności? | Albert Einstein
Jakie dwa pierwiastki odkryli Maria Skłodowska-Curie i Piotr Curie w 1898 roku? | Polon i rad
Z jakiego pierwiastka zbudowany jest diament? | Z węgla
Jak nazywa się przejście ciała stałego bezpośrednio w gaz? | Sublimacja
Jakie pH ma czysta woda? | 7
Co mierzy barometr? | Ciśnienie atmosferyczne
Jaka cząstka w atomie ma ładunek ujemny? | Elektron
Jaki symbol chemiczny ma srebro? | Ag
Jaki symbol chemiczny ma potas? | K
Z jakich dwóch metali składa się głównie brąz? | Z miedzi i cyny
Z jakich dwóch metali składa się mosiądz? | Z miedzi i cynku
W jakiej skali mierzy się twardość minerałów? | W skali Mohsa
Ile stopni Celsjusza ma w zaokrągleniu zero bezwzględne? | Minus 273
Jaki gaz, lżejszy od powietrza i niepalny, wypełnia balony na festynach? | Hel
Kto podobno odkrył prawo wyporu w wannie? | Archimedes
Jaką literą oznacza się prędkość światła w próżni? | c
Jaki jest wzór chemiczny wody? | H₂O
Jaka szklana bryła rozszczepia światło białe na barwy tęczy? | Pryzmat

# Astronomia
Która planeta leży najbliżej Słońca? | Merkury
Która planeta jest największa w Układzie Słonecznym? | Jowisz
Ile planet liczy Układ Słoneczny? | Osiem
Która planeta nazywana jest Czerwoną Planetą? | Mars
Kto pierwszy stanął na Księżycu? | Neil Armstrong
Kto był pierwszym człowiekiem w kosmosie? | Jurij Gagarin
Kto był pierwszym Polakiem w kosmosie? | Mirosław Hermaszewski
Jak nazywał się Polak, który w 2025 roku poleciał na Międzynarodową Stację Kosmiczną? | Sławosz Uznański-Wiśniewski
Jak nazywa się nasza galaktyka? | Droga Mleczna
Kto napisał „O obrotach sfer niebieskich”? | Mikołaj Kopernik
Jaka gwiazda leży najbliżej Ziemi? | Słońce
Jak nazywa się największy księżyc Saturna? | Tytan
Jak nazywał się pierwszy sztuczny satelita Ziemi? | Sputnik 1
Jaka gwiazda wskazuje północ? | Gwiazda Polarna
Jakie ciało niebieskie przestało być uznawane za planetę w 2006 roku? | Pluton
W którym roku człowiek po raz pierwszy wylądował na Księżycu? | 1969
W jakim gwiazdozbiorze leży Wielki Wóz? | W Wielkiej Niedźwiedzicy
Jakie dwa księżyce ma Mars? | Fobos i Deimos

# Matematyka
Ile wynosi pierwiastek kwadratowy ze 144? | 12
Ile stopni ma suma kątów w trójkącie? | 180
Ile boków ma dwunastokąt? | Dwanaście
Jaka jest najmniejsza liczba pierwsza? | 2
Ile wynosi 7 razy 8? | 56
Jaką liczbę oznacza rzymskie L? | 50
Jaką liczbę oznacza rzymskie D? | 500
Ile wynosi 2 do potęgi dziesiątej? | 1024
Jak nazywa się najdłuższy bok trójkąta prostokątnego? | Przeciwprostokątna
Ile ścian ma sześcian? | Sześć
Ile wierzchołków ma sześcian? | Osiem
Ile to jest tuzin tuzinów? | 144
Ile zer ma milion? | Sześć
Ile zer ma miliard? | Dziewięć
Ile wynosi 15 procent z 200? | 30
Jak nazywa się czworokąt o czterech równych bokach i niekoniecznie prostych kątach? | Romb
Ile sekund ma godzina? | 3600
Jak nazywa się wynik dzielenia? | Iloraz
Jak nazywa się wynik mnożenia? | Iloczyn
Ile krawędzi ma sześcian? | Dwanaście

# Muzyka
Gdzie urodził się Fryderyk Chopin? | W Żelazowej Woli
Kto skomponował operę „Halka”? | Stanisław Moniuszko
Kto skomponował „Cztery pory roku”? | Antonio Vivaldi
Ile strun mają skrzypce? | Cztery
Ile strun ma klasyczna gitara? | Sześć
Który zespół nagrał „Bohemian Rhapsody”? | Queen
Jak miał na imię Mozart: Wolfgang i…? | Amadeusz
Z jakiego miasta pochodził zespół The Beatles? | Z Liverpoolu
Kto śpiewał „Dziwny jest ten świat”? | Czesław Niemen
Kto skomponował „Odę do radości”? | Ludwig van Beethoven
Z jakiego kraju pochodzi zespół ABBA? | Ze Szwecji
Kto nagrał album „Thriller”? | Michael Jackson
Jaki zespół nagrał album „The Dark Side of the Moon”? | Pink Floyd
Jak nazywa się pięć linii, na których zapisuje się nuty? | Pięciolinia
Ile klawiszy ma standardowy fortepian? | 88
Kto był wokalistą zespołu Dżem w latach osiemdziesiątych, zmarłym w 1994 roku? | Ryszard Riedel
Jaki zespół śpiewał „Autobiografię”? | Perfect
Kto skomponował „Bolero”? | Maurice Ravel
Z którego kraju pochodzi fado? | Z Portugalii
Kto skomponował „Jezioro łabędzie”? | Piotr Czajkowski
Co ile lat odbywa się Konkurs Chopinowski w Warszawie? | Co pięć lat
Na jakim instrumencie grał Louis Armstrong? | Na trąbce
Kto napisał słowa polskiego hymnu narodowego? | Józef Wybicki

# Sztuka i architektura
Kto namalował „Mona Lisę”? | Leonardo da Vinci
Kto namalował „Bitwę pod Grunwaldem”? | Jan Matejko
Kto namalował „Szał uniesień”? | Władysław Podkowiński
Kto namalował „Gwiaździstą noc”? | Vincent van Gogh
Kto wyrzeźbił „Dawida” stojącego we Florencji? | Michał Anioł
W jakim muzeum można zobaczyć „Mona Lisę”? | W Luwrze
Kto namalował „Guernikę”? | Pablo Picasso
Kto namalował „Krzyk”? | Edvard Munch
Kto wyrzeźbił ołtarz mariacki w Krakowie? | Wit Stwosz
Kto zaprojektował Sagradę Famílię? | Antoni Gaudí
W jakim mieście znajduje się „Dama z gronostajem”? | W Krakowie
Kto namalował „Dziewczynę z perłą”? | Johannes Vermeer
Kto namalował „Trwałość pamięci” z miękkimi zegarami? | Salvador Dalí
W którym mieście stoi Krzywa Wieża o wysokości około 56 metrów, dzwonnica katedry? | W Pizie
W jakim mieście stoi Koloseum? | W Rzymie
Kto namalował „Stańczyka”? | Jan Matejko
Kto namalował „Babie lato”? | Józef Chełmoński
Jak nazywa się obraz ułożony z drobnych kamyków lub szkiełek? | Mozaika
Jaki styl architektury cechują łuki ostre i sklepienia krzyżowo-żebrowe? | Gotyk
Kto namalował sufit Kaplicy Sykstyńskiej? | Michał Anioł
Jak nazywa się japońska sztuka składania papieru? | Origami

# Film i telewizja
Kto wyreżyserował „Pianistę”? | Roman Polański
Kto wyreżyserował „Człowieka z marmuru”? | Andrzej Wajda
Kto wyreżyserował „Misia”? | Stanisław Bareja
Kto wyreżyserował „Seksmisję”? | Juliusz Machulski
Kto wyreżyserował „Idę”, nagrodzoną Oscarem? | Paweł Pawlikowski
Jak miał na nazwisko kapitan Hans, bohater „Stawki większej niż życie”? | Kloss
Jak nazywał się czołg czterech pancernych? | Rudy (102)
Jak miał na imię pies czterech pancernych? | Szarik
Kto zagrał Jacka w „Titanicu”? | Leonardo DiCaprio
Kto wyreżyserował „Szczęki” i „Park Jurajski”? | Steven Spielberg
Jak nazywa się zielony ogr z animacji studia DreamWorks? | Shrek
Kto zagrał Forresta Gumpa? | Tom Hanks
Jaka rybka jest poszukiwana w filmie Pixara z 2003 roku? | Nemo
Kto stworzył Myszkę Miki wraz z Ubem Iwerksem? | Walt Disney
Kto wyreżyserował „Psychozę”? | Alfred Hitchcock
W jakim fikcyjnym mieście działa Batman? | W Gotham
Jak brzmi numer agenta Jamesa Bonda? | 007
Kto wyreżyserował „Pulp Fiction”? | Quentin Tarantino
Kto zagrał główną rolę w „Znachorze” z 1981 roku? | Jerzy Bińczycki
Jak nazywa się planeta, na której wychował się Luke Skywalker? | Tatooine
Jak miał na imię rysunkowy brat Lolka? | Bolek
Kto reżyserował cykl filmów „Dekalog”? | Krzysztof Kieślowski
Jak nazywają się nagrody Amerykańskiej Akademii Filmowej? | Oscary
W którym mieście odbywa się festiwal, na którym przyznaje się Złotą Palmę? | W Cannes

# Sport
Ilu zawodników jednej drużyny piłkarskiej przebywa na boisku na początku meczu? | Jedenastu
Ile kół jest na fladze olimpijskiej? | Pięć
Ilu zawodników jednej drużyny gra na boisku w siatkówkę halową? | Sześciu
Ilu zawodników jednej drużyny gra na parkiecie w koszykówce? | Pięciu
Ile kilometrów w zaokrągleniu ma maraton? | 42
W jakiej dyscyplinie sławę zdobył Adam Małysz? | Skoki narciarskie
W jakiej dyscyplinie zwycięża Iga Świątek? | Tenis
W jakim rzucie złote medale olimpijskie zdobywała Anita Włodarczyk? | Rzut młotem
Kto strzelił dla Polski na Wembley w 1973 roku? | Jan Domarski
Kto był bramkarzem Polski na Wembley w 1973 roku? | Jan Tomaszewski
Które miejsce zajęła Polska na mundialu w 1974 roku? | Trzecie
W jakim mieście odbyły się letnie igrzyska olimpijskie w 2024 roku? | W Paryżu
W jakim kraju narodziły się igrzyska olimpijskie? | W Grecji
Jakiego koloru koszulkę nosi lider Tour de France? | Żółtą
Ile dołków ma standardowe pole golfowe? | 18
Na jakiej nawierzchni gra się na Wimbledonie? | Na trawie
Kto wygrał piłkarskie mistrzostwa świata w Katarze w 2022 roku? | Argentyna
W jakiej dyscyplinie rywalizowała Justyna Kowalczyk? | Biegi narciarskie
W jakiej dyscyplinie startował Robert Korzeniowski? | Chód sportowy
Ile punktów w koszykówce daje rzut wolny? | Jeden
Ile pól ma szachownica? | 64
Która figura szachowa porusza się tylko po skosie? | Goniec
Ile minut trwa mecz piłkarski bez doliczonego czasu i dogrywki? | 90
Z jakiego kraju pochodzi judo? | Z Japonii
Kto wraz z Tenzingiem Norgayem pierwszy zdobył Mount Everest? | Edmund Hillary
Który polski kolarz zdobył w 2014 roku szosowe mistrzostwo świata? | Michał Kwiatkowski
Kto jako pierwszy zdobył Koronę Himalajów i Karakorum? | Reinhold Messner

# Język polski
Ile przypadków ma język polski? | Siedem
Jaki przypadek odpowiada na pytania: kogo? czego? | Dopełniacz
Jaki przypadek odpowiada na pytania: komu? czemu? | Celownik
Jak nazywa się wyraz o przeciwnym znaczeniu? | Antonim
Jak nazywa się wyraz bliskoznaczny? | Synonim
Jaka część mowy odpowiada na pytanie „jaki”? | Przymiotnik
Dokończ przysłowie: gdzie kucharek sześć, tam… | nie ma co jeść
Dokończ przysłowie: bez pracy nie ma… | kołaczy
Dokończ przysłowie: nie chwal dnia przed… | zachodem słońca
Dokończ przysłowie: jak sobie pościelesz, tak się… | wyśpisz
Dokończ przysłowie: darowanemu koniowi nie zagląda się… | w zęby
Dokończ przysłowie: kwiecień plecień, bo przeplata… | trochę zimy, trochę lata
Jak nazywa się słowo czytane tak samo od przodu i od tyłu? | Palindrom
Jak brzmi liczba mnoga słowa „rok”? | Lata
Czyja pięta oznacza słaby punkt? | Achillesa
Co oznacza skrót „itd.”? | I tak dalej
Jak nazywa się ośmiowersowa strofa: oktawa czy tercyna? | Oktawa
Jak nazywa się utwór złożony z 14 wersów? | Sonet

# Mitologia i religia
Kto był najwyższym bogiem Greków? | Zeus
Jaki był rzymski odpowiednik Posejdona? | Neptun
Jak nazywał się trójgłowy pies strzegący Hadesu? | Cerber
Kto ukradł bogom ogień i dał go ludziom? | Prometeusz
Kto zabił Minotaura? | Tezeusz
Ile prac wykonał Herakles? | Dwanaście
Jaka bogini wyłoniła się z morskiej piany? | Afrodyta
Kto w Biblii zbudował arkę? | Noe
Kto pokonał Goliata? | Dawid
Jak nazywa się święta księga islamu? | Koran
Do jakiego miasta pielgrzymują muzułmanie w ramach hadżdżu? | Do Mekki
Jaki nordycki bóg władał młotem Mjöllnir? | Thor
Jakie zwierzę miało wykarmić Romulusa i Remusa? | Wilczyca
Ile jest przykazań w Dekalogu? | Dziesięć
Jak nazywał się apostoł, który nie uwierzył w zmartwychwstanie, póki nie zobaczył ran? | Tomasz
Kto był egipskim bogiem z głową szakala? | Anubis
Za ile srebrników Judasz wydał Jezusa? | Za trzydzieści
Kto wymyślił konia trojańskiego? | Odyseusz

# Kuchnia
Z jakiego kraju pochodzi feta? | Z Grecji
Z jakiego owocu robi się wino? | Z winogron
Z czego robi się tofu? | Z soi
Jaki główny składnik ma guacamole? | Awokado
Z jakiego kraju pochodzi gulasz? | Z Węgier
Z jakiego kraju pochodzi sushi? | Z Japonii
Jaka przyprawa uchodzi za najdroższą na świecie? | Szafran
Z czego robi się hummus? | Z ciecierzycy
Z jakiego mleka robi się tradycyjny oscypek? | Z owczego
Z jakiego miasta pochodzą rogale świętomarcińskie? | Z Poznania
Z jakim miastem kojarzą się tradycyjne polskie pierniki? | Z Toruniem
Z jakich ziaren powstaje czekolada? | Z ziaren kakaowca
Jak nazywa się hiszpańska potrawa z ryżu i szafranu, rodem z Walencji? | Paella
Jak nazywa się zimna hiszpańska zupa z pomidorów? | Gazpacho
Z jakiego zboża robi się kaszę mannę? | Z pszenicy
Jaki alkohol jest bazą mojito? | Rum
Jaki ser tradycyjnie kładzie się na pizzę margheritę? | Mozzarella
Jakie warzywo jest podstawą barszczu czerwonego? | Burak
Co wchodzi w skład kogla-mogla? | Żółtka i cukier

# Technika i wynalazki
Kto wynalazł dynamit? | Alfred Nobel
Kto wynalazł ruchomą czcionkę w piętnastowiecznej Europie? | Johannes Gutenberg
Kto skonstruował lampę naftową? | Ignacy Łukasiewicz
Kto opatentował telefon w 1876 roku? | Alexander Graham Bell
Jak nazywali się bracia, którzy w 1903 roku odbyli pierwszy lot samolotem z silnikiem? | Wright
Kto odkrył penicylinę? | Alexander Fleming
Kto odkrył promienie X? | Wilhelm Röntgen
Ile bitów ma bajt? | Osiem
Kto stworzył sieć WWW? | Tim Berners-Lee
Jaka firma stworzyła iPhone’a? | Apple
Kto założył Microsoft wraz z Paulem Allenem? | Bill Gates
Jakie urządzenie wskazuje północ? | Kompas
Co mierzy sejsmograf? | Drgania ziemi (trzęsienia ziemi)
Co mierzy tachometr w samochodzie: obroty czy temperaturę? | Obroty
Jak nazywa się przyrząd do oglądania bardzo małych obiektów? | Mikroskop
Jaki układ liczbowy stosują komputery? | Dwójkowy (binarny)
Co oznacza skrót GPS w tłumaczeniu na polski: globalny system czego? | Pozycjonowania
Do czego służyła niemiecka Enigma? | Do szyfrowania wiadomości

# Świat i życie codzienne
Jaką walutą płaci się w Japonii? | Jenem
Jaką walutą płaci się w Czechach? | Koroną czeską
Jaką walutą płaci się w Szwajcarii? | Frankiem szwajcarskim
Jaki jest pierwszy kolor tęczy od zewnątrz? | Czerwony
Ile dni ma luty w roku przestępnym? | 29
Jaki kamień szlachetny jest zielony: szmaragd czy szafir? | Szmaragd
Jakie dwa kolory ma flaga Ukrainy? | Niebieski i żółty
Jakiego koloru jest krzyż na fladze Szwajcarii? | Białego
Jakim językiem mówi się głównie w Brazylii? | Portugalskim
Jakim językiem mówi się w Austrii? | Niemieckim
Ile gwiazd jest na fladze Unii Europejskiej? | Dwanaście
Ile gwiazd jest na fladze Stanów Zjednoczonych? | Pięćdziesiąt
Jaki wspólny numer alarmowy obowiązuje w całej Unii Europejskiej? | 112
Jak nazywa się lęk przed zamkniętymi pomieszczeniami? | Klaustrofobia
Jak nazywa się lęk przed pająkami? | Arachnofobia
Ile kart jest w pełnej talii bez jokerów? | 52
Ile lat trwa wiek? | Sto
Jaki dzień obchodzimy 11 listopada? | Narodowe Święto Niepodległości
Jaki król widnieje na banknocie 100 złotych? | Władysław Jagiełło
Jaki władca widnieje na banknocie 10 złotych? | Mieszko I
Jaka rocznica ślubu to złote gody? | Pięćdziesiąta
Jakie jest rozwinięcie skrótu PKP? | Polskie Koleje Państwowe
Jaki znak zodiaku następuje po Baranie? | Byk
Jakie miasto jest siedzibą głównej kwatery ONZ? | Nowy Jork
`;

  // Wspólny parser: tej samej postaci używają pytania wklejane przez prowadzącego.
  function czytajPytania(tekst, domyslnaKategoria = 'Własne') {
    let kategoria = domyslnaKategoria;
    const pytania = [];
    const bledy = [];
    tekst.split(/\r?\n/).forEach((linia, i) => {
      const l = linia.trim();
      if (!l) return;
      if (l.startsWith('#')) {
        kategoria = l.slice(1).trim() || domyslnaKategoria;
        return;
      }
      const ciecie = l.lastIndexOf('|');
      const p = l.slice(0, ciecie).trim();
      const o = l.slice(ciecie + 1).trim();
      if (ciecie < 1 || !p || !o) bledy.push(i + 1);
      else pytania.push({ k: kategoria, p, o });
    });
    return { pytania, bledy };
  }

  const PYTANIA = czytajPytania(TEKST).pytania;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PYTANIA;
    module.exports.czytajPytania = czytajPytania;
  } else {
    root.PYTANIA = PYTANIA;
    root.czytajPytania = czytajPytania;
  }
})(typeof window !== 'undefined' ? window : globalThis);
