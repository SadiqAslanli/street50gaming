import Image from "next/image";
import Compare from "@/components/Compare";
import Drive from "@/components/Drive";
import Weather from "@/components/Weather";
import release from "@/data/release.json";
import android from "@/data/android.json";

const skies = [
  { img: "hava-yagis", name: "Yağış", text: "Asfalt islanır, stop işıqları yolda əks olunur. Əyləc yolu uzanır, sürəti əvvəlcədən azaldın." },
  { img: "hava-gece", name: "Gecə", text: "Küçə fənərləri və bayram işıqları yanır. Faraları yandırmağı unutmayın." },
  { img: "hava-qurub", name: "Qürub", text: "Günəş alçalır, kölgələr uzanır, yolun üstünə yüngül duman çökür." },
  { img: "hava-qar", name: "Qar", text: "Təkərlərin tutuşu azalır. Sükanı və qazı yumşaq işlədin." },
];
const places = [
  { img: "goyercin", name: "Göyərçin abidəsi", text: "Sülh küçəsinin sonunda, dənizin yaxınlığında." },
  { img: "giris", name: "Şəhərin girişi", text: "Gecə işıqları ilə sizi qarşılayan tağ." },
  { img: "univ", name: "Dövlət Universiteti", text: "Qarşısındakı dayanacaqda tələbələr avtobus gözləyir." },
  { img: "bagca", name: "Bağça Şəhər", text: "Piyada düyməni basanda svetofor qırmızıya keçir." },
  { img: "karvan", name: "Karvan bazarı", text: "Avtobuslar burada sərnişin düşürüb-götürür." },
  { img: "heyder", name: "Heydər parkı", text: "Fəvvarələr və işıqlı xiyaban." },
];
const cars = [
  { img: "lada2107", name: "07", text: "Hekayə bu maşınla başlayır. Arxası yüngüldür, döngədə tez sürüşür." },
  { img: "niva", name: "Niva", text: "Klassik Niva. Dördtəkərli ötürmə, hündür asqı, torpaq yolda evindədir." },
  { img: "niva-urban", name: "Niva Urban", text: "Eyni etibarlı Niva, şəhər üçün yenilənmiş görünüşdə." },
  { img: "lada2115", name: "Lada 2115", text: "Şəhərin tanış sedanı. Yüngüldür, mexaniki qutu ilə gedir." },
  { img: "dena", name: "Xəzər", text: "Müasir salon, böyük monitor, sakit gediş." },
  { img: "prius", name: "Toyota Prius", text: "Hibrid mühərrik, pilləsiz qutu. Şəhərdə demək olar səssiz gedir." },
  { img: "megane-3", name: "Renault Megane 3", text: "Beş pilləli mexaniki qutu, sakit gediş. Döngədə arxası yolu yaxşı tutur." },
  { img: "corolla", name: "Toyota Corolla", text: "Sadə, etibarlı, qənaətli. Hər gün üçün sedan." },
  { img: "elantra", name: "Hyundai Elantra", text: "Cəld sükan, yığcam gövdə, rahat salon." },
  { img: "e240", name: "Mercedes E240", text: "Məşhur “dördgöz”. Yumşaq gediş, avtomat qutu, rahat salon." },
  { img: "sorento", name: "Kia Sorento 2003", text: "3,8 litrlik V6 mühərrik. Ağır, rahat və güclüdür." },
  { img: "pajero", name: "Mitsubishi Pajero 1998", text: "3,5 litrlik V6, dördtəkərli ötürmə. Hündürdür, ehtiyat təkəri arxa qapıdadır." },
  { img: "bmw-patrul", name: "BMW 320i Yol Patrul Xidməti", text: "Polis maşını: mayaklar, iki cür sirena və səsinizi rupordan küçəyə verən telsiz. Sabitlik sistemi maşını döngədə yolda saxlayır." },
  { img: "sorento-2017", name: "Kia Sorento 2017", text: "2.0 turbo dizel, avtomat qutu, dördtəkərli ötürmə. Aşağı dövrlərdə güclü çəkir." },
  { img: "sorento-2021", name: "Kia Sorento 2021", text: "2.2 turbo dizel, səkkiz pilləli qutu. Dördtəkərli ötürmə, künclü və möhkəm görünüş." },
  { img: "optima", name: "Kia Optima", text: "İdman ruhlu sedan. Asqısı sərtdir, döngəni yaxşı alır." },
  { img: "k5", name: "Kia K5 2022", text: "Optimanın davamçısı. İti faralar, qəhvəyi dəri salon." },
  { img: "sonata", name: "Hyundai Sonata", text: "Geniş salon, yumşaq asqı, uzun yol üçün rahat sedan." },
  { img: "sonata-2021", name: "Hyundai Sonata 2021", text: "Kupe kimi alçaq gövdə, səkkiz pilləli avtomat qutu." },
  { img: "camry", name: "Toyota Camry", text: "Sakit və möhkəm biznes sedanı." },
  { img: "camry-2020", name: "Toyota Camry 2020", text: "Yeni nəsil Camry. Daha alçaq, daha güclü, sükana daha tez cavab verir." },
  { img: "x5", name: "BMW X5", text: "Üç litrlik altı silindrli mühərrik, avtomat qutu. Ağır görünür, amma cəld gedir." },
];
const inside = [
  { name: "Canlı şəhər", text: "Avtobuslar marşrut üzrə işləyir, piyadalar yolu keçir, svetoforlar növbə ilə yanır." },
  { name: "Yol polisi", text: "Sürət həddini aşsanız, arxanızca düşə bilər." },
  { name: "Maşının monitoru", text: "Xəritə, radio, öz mahnılarınız və YouTube sürərkən əlinizin altındadır." },
  { name: "Telefonda", text: "Ekrandakı sükanla sürün, barmağınızla ətrafa baxın, salondakı düymələrə toxunub işlədin. Sükanın tərəfini ayarlardan dəyişmək olur." },
  { name: "Qaraj", text: "Rəngi, diskləri, asqını və nömrəni zövqünüzə görə dəyişin. Qabaq və arxa şüşəyə öz yazınızı yazın." },
];
const commons = "https://commons.wikimedia.org/wiki/File:";
const pairs = [
  { img: "goyercin", name: "Göyərçin", credit: "Foto: Fidan's amazing world, CC BY-SA 4.0, kəsilmiş variant", link: commons + "Goyerchin_Parki,symbol_of_Sumgayit_an_amazing_place_to_walk_by_and_enjoy.jpg" },
  { img: "yazi", name: "Girişdəki yazı", credit: "Foto: Aykhan Zayedzadeh, CC BY-SA 4.0, kəsilmiş variant", link: commons + "Entrance_sign_of_Sumqay%C4%B1t.jpg" },
  { img: "mescid", name: "Cümə məscidi", credit: "Foto: Qolcomaq, CC BY-SA 4.0, kəsilmiş variant", link: commons + "C%C3%BCm%C9%99_m%C9%99scidi_(Sumqay%C4%B1t).jpg" },
  { img: "bulvar", name: "Bulvar", credit: "Foto: Tərxan Paşazadə, CC BY-SA 4.0", link: commons + "Sumqay%C4%B1t_bulvar%C4%B1,_04.09.2016_-_20.jpg" },
];
const mb = Math.round(release.size / 1048576);

export default function Page() {
  return (
    <>
      <Drive />
      <header className="bar">
        <a className="mark" href="#"><Image src="/img/logo.png" alt="Street50" width={2000} height={559} priority /></a>
        <nav aria-label="Bölmələr"><a href="#hava">Hava</a><a href="#seher">Şəhər</a><a href="#masinlar">Maşınlar</a><a href="#onlayn">Onlayn</a></nav>
        <a className="btn small" href="#yukle">Yüklə</a>
      </header>

      <main>
        <section className="hero" data-limit="60">
          <div className="layer" data-depth="0.6"><Image src="/img/hero-back.jpg" alt="" fill priority sizes="100vw" /></div>
          <div className="layer" data-depth="0.8"><Image src="/img/hero-car.png" alt="Qırmızı 07 yaş yolda sürətlənir, egzozundan alov çıxır" fill priority sizes="100vw" /></div>
          <div className="lead">
            <h1>Sumqayıt küçələrində sükan arxasına keçin</h1>
            <p>Tanış küçələr, canlı nəqliyyat, dəyişən hava. Tək sürün və ya dostlarınızı öz serverinizə dəvət edin. Kompüterdə və telefonda.</p>
            <a className="btn big" href="/download/latest">Windows üçün yüklə</a>
            <a className="btn big phone" href="/download/android">Telefon üçün yüklə</a>
            <small>Pulsuz, versiya {release.version}, {mb} MB</small>
          </div>
        </section>

        <Weather skies={skies} />

        <section className="town" id="seher" data-limit="50">
          <div className="head"><h2>Tanıdığınız yerlər</h2><p>Küçələr açıq xəritə əsasında, binalar isə fotoşəkillərə baxılaraq qurulub. Hər yeni versiyada şəhər bir az da böyüyür.</p></div>
          <div className="places">
            {places.map((p, i) => (
              <figure key={p.img}>
                <Image src={`/img/${p.img}.jpg`} alt={`${p.name}, oyundan görüntü`} width={1600} height={900} sizes={i < 2 ? "(max-width: 700px) 100vw, 50vw" : "(max-width: 700px) 100vw, 25vw"} />
                <figcaption><h3>{p.name}</h3><p>{p.text}</p></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="compare" id="muqayise" data-limit="70">
          <div className="head"><h2>Oyunda və həyatda</h2><p>Eyni yerin iki görüntüsü. Ortadakı xətti sürüşdürüb müqayisə edin.</p></div>
          <Compare pairs={pairs} />
        </section>

        <section className="cars" id="masinlar" data-limit="90">
          <div className="head"><h2>Köhnə 07-dən öz qarajınıza</h2><p>Yarışlarda pul qazanın, yeni maşın alın və onu qarajda istədiyiniz kimi dəyişin.</p></div>
          {Array.from({ length: Math.ceil(cars.length / 3) }, (_, n) => cars.slice(n * 3, n * 3 + 3)).map((row, i) => <div className={i ? "lane three" : "lane three first"} key={i}>
            {row.map((c) => (
              <article key={c.img}>
                <Image src={`/img/car-${c.img}.png`} alt={`${c.name}, oyundakı görünüşü`} width={800} height={450} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 25vw" />
                <h3>{c.name}</h3><p>{c.text}</p>
              </article>
            ))}
          </div>)}
          <dl className="inside">{inside.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl>
        </section>

        <section className="online" id="onlayn" data-limit="40">
          <Image src="/img/online.jpg" alt="" fill sizes="100vw" />
          <div className="panel">
            <h2>Dostlarınızla eyni yolda</h2>
            <p>Server öz kompüterinizdə açılır, ayrıca heç nə qurmaq lazım deyil.</p>
            <ol>
              <li><b>Server açın.</b> Ad verin, istəsəniz, şifrə qoyun və şəhərə daxil olun.</li>
              <li><b>Dostunuzu dəvət edin.</b> Eyni Wi-Fi şəbəkəsində olan dostunuz serveri siyahıda görür. Başqa evdən qoşulmaq hər iki tərəfin internet provayderindən asılıdır.</li>
              <li><b>Birlikdə sürün.</b> Telefon və kompüter eyni serverə qoşula bilir, bunun üçün ikisində də 0.6 versiyası olmalıdır. Hamı eyni maşınları, avtobusları və svetoforları görür. Sol pəncərəni açsanız, musiqiniz yaxındakı dostlarınıza da çatır. K düyməsi ilə hamıya yaza, Enter ilə dostunuzun maşınına minə bilərsiniz.</li>
            </ol>
          </div>
        </section>

        <section className="get" id="yukle" data-limit="20">
          <div className="get-main">
            <h2>Yükləyin və yola çıxın</h2>
            <a className="btn big" href="/download/latest">Street50 {release.version} yüklə</a>
            <small>Windows üçün quraşdırma faylı, {mb} MB</small>
            <a className="btn big" href="/download/android">Android {android.version} yüklə</a>
            <small>Telefon üçün APK faylı, {Math.round(android.size / 1e6)} MB. Bu, sınaq versiyasıdır.</small>
            {release.news && <p className="news"><b>Windows {release.version} versiyasında:</b> {release.news}</p>}
          </div>
          <dl>
            <div><dt>Sistem tələbi</dt><dd>Kompüter: 64 bitlik Windows 10 və ya Windows 11. Telefon: Android 8 və ya daha yeni, 64 bitlik prosessor.</dd></div>
            <div><dt>Telefona necə qurmalı</dt><dd>APK faylını telefonda yükləyib açın. Telefon soruşsa, brauzerə «Naməlum tətbiqləri quraşdırmaq» icazəsi verin. Telefon versiyası özü yenilənmir, yenisini buradan yükləyin.</dd></div>
            <div><dt>Windows-da yenilənmə</dt><dd>Oyun hər açılanda yeni versiyanı yoxlayır. Yeni versiya varsa, menyuda «Güncəllə» düyməsi görünür. Yaddaşınız və mahnılarınız silinmir.</dd></div>
            <div><dt>Windows xəbərdarlıq göstərsə</dt><dd>Oyunun rəqəmsal imzası hələ yoxdur, ona görə belə pəncərə çıxa bilər. «Ətraflı məlumat», sonra «Yenə də işə sal» seçin.</dd></div>
          </dl>
        </section>
      </main>
      <footer><Image src="/img/logo.png" alt="Street50" width={2000} height={559} /><p>Maşın markaları sahiblərinə məxsusdur, oyunun onlarla əlaqəsi yoxdur.<br />© 2026-2027 Street50. Bütün hüquqlar qorunur.</p><a href="/lisenziyalar">Lisenziyalar</a></footer>
    </>
  );
}
