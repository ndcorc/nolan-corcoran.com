/**
 * Import patristic quotes from Shedd's History of Christian Doctrine (idempotent).
 * Skips duplicates; upgrades overlapping rows when the Shedd text is more extensive.
 *
 * After running:
 *   SANITY_API_WRITE_TOKEN=<token> yarn migrate:patristic-quotes
 */
import fs from 'fs';
import path from 'path';
import {
    formatSubtopics,
    parsePatristicQuotesCsv,
    parseSubtopics,
    type PatristicQuoteCsvRow
} from './lib/patristicQuotesCsv';
import { normalizeQuoteText } from './lib/parsePatristicsCanonDocx';

const CSV_PATH = path.join(process.cwd(), 'data/patristic_quotes_complete.csv');
const SHEDD = 'Shedd — History of Christian Doctrine';

const NEW_QUOTES: PatristicQuoteCsvRow[] = [
    {
        ID: 'FC1015',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'They who live according to reason are Christians, even though they are regarded as godless (ἄθεοι); such for example were Socrates and Heraclitus among the Greeks.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Justin Martyr, in his Apology addressed to the Roman emperor, expresses himself as follows: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1016',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Now we believe, not because of thy saying, for we have heard him ourselves, and know that this is indeed the Christ, the Saviour of the world',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The position which the Church sustains to the individual is indicated, remarks Augustine, in the words of the Samaritans to the Samaritan woman: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1017',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'quod est fides, nisi credere quod non vides.',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Says Augustine, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1018',
        Father: 'Polycarp',
        Died_AD: 'c.69-155',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '4 These expressions relate, it will of course be understood, to faith in its most general signification. They were not made with any direct reference to that more restricted and peculiar act of the soul by which the justifying work of the Redeemer is appropriated; though, it deserves to be noticed, they are not without a valid application to the doctrine of justifying faith itself. But these and similar statements of the defender of Christianity were intended to specify the nature of that general attitude of the mind towards revealed truth, and invisible things, which is required of man, in order that he may apprehend them. The apologist claimed that this recumbency of the soul upon the supernatural, the invisible, the specially revealed, was a most reasonable, and, in one sense of the word, as Augustine teaches, a natural act and state of the human mind. Employing the term',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Polycarp in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1019',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'We are wont to say that all miracles and wonders are contrary to nature; but they are not. For how can that which occurs by the will of God be contrary to nature, when the will of God itself constitutes the nature of everything that exists? The miracle, consequently, does not take place contrary to universal nature, but contrary only to nature so far as it is known to us; although, even those things which occur in nature as known to us are not less wonderful, and stupendous, to those who would carefully consider them, were it not that men are accustomed to wonder only at things that are infrequent and rare.… That miracle of our Lord Jesus Christ, by which he made the water wine, is not wonderful to those who know that it was GOD who performed it. For He who made wine on that marriage day, in those six waterpots which he commanded to be filled with water, makes wine the whole year round in the grape vines. But this latter we do not wonder at, because it occurs all the year round. By reason of the uniformity we lose our wonder.',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Says Augustine: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1020',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The devil is jealous of the truth in various ways. Sometimes he affects it, in order by defending, to overthrow it. He maintains one only supreme Lord, the omnipotent former of the world, in order to construct a heresy out of this unit (unico). He says that the Father descended into a virgin, was himself born of her, himself suffered, and finally that the Father himself is Jesus Christ.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Patristic Fallibility',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The opening sentences of this treatise are characteristic. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1021',
        Father: 'Ignatius',
        Died_AD: 'c.35-108',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '(Ἰησοῦ Χριστοῦ, τοῦ θεοῦ ἡμῶν). Writing to the church at Rome, he describes them, in his greeting, as',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Ignatius in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1022',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Have we not one God, and one Christ? Is there not one Spirit of grace, who is poured out upon us, and one calling in Christ?',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            '46), asks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1023',
        Father: 'Polycarp',
        Died_AD: 'c.69-155',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'For this, and for all things, I praise thee, I bless thee, I glorify thee, together with the eternal and heavenly Jesus, thy beloved Son; with whom to thee, and the Holy Ghost, be glory, both now, and to all succeeding ages. Amen.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            '14), closed his prayer at the stake with the glowing ascription: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1024',
        Father: 'Ignatius',
        Died_AD: 'c.35-108',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Study, that whatsoever ye do, ye may prosper both in body and spirit, in faith and charity, in the Son, and in the Father, and in the Holy Spirit,',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            '13), places the Son first in the enumeration of the three Persons in the trinity: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1025',
        Father: 'Barnabas',
        Died_AD: 'c.70-130',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'For this cause, the Lord endured to suffer for our souls, although he was Lord of the whole earth, to whom he [the Father] said before the making of the world: \'Let us make man after our own image and likeness.\'',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Barnabas in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1026',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'God in the beginning, before all creation (πρὸ παντῶν τῶν κτισμάτων), begat from himself a certain rational Power (γεγέννηκε δύναμιν τινὰ ἐξ ἑαυτοῦ λογικὴν), who is called by the Holy Spirit, the Glory of the Lord, sometimes the Son, sometimes the Wisdom.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Respecting the nature and dignity of the Logos, Justin remarks that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1027',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'was generated from the Father by his energy and will, yet without any abscission or division of the essence of the Father.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Respecting the nature and dignity of the Logos, Justin remarks that he says in another passage, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1028',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'This rational Power is not, like the light of the sun, merely nominally different [from the Father], but really another numerically (οὐκ ὡς τὸ ἡλίου φῶς ὀνόματι μόνον ἀριθμεῖται, ἀλλὰ καὶ ἀριθμῷ ἕτερόν τὶ ἐστὶ). In this passage, Justin teaches that the second Person does not merely sustain the relation to the Divine Essence that a sunbeam does to the sun. He is numerically distinct, ἕτερόν τὶ, a subsistence, and not a mere effluence or emanation. The pre-existence and eternity of the Logos are asserted by Justin in the following passages:',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Justin Martyr in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1029',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'This Being who was really begotten of the Father, and proceeded from him, existed before all creatures (πρὸ παντῶν ποιημάτων) with the Father, and conversed with him.',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The pre-existence and eternity of the Logos are asserted by Justin in the following passages: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1030',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the Logos is the First-Begotten of God, and he is God',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            '63) has already been cited, in which he says that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1031',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'forasmuch as he was not Christ who is God, nor the Son of God',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In the Dialogue with Trypho, Justin remarks concerning Joshua, that he distributed to the Israelites an inheritance which was not eternal, but only temporal, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1032',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'We worship the creator of this universe.… Again, we have learned that he who taught us these things, and who for this end was born (γεννηθέντα), even Jesus Christ, who was crucified under Pontius Pilate the procurator of Judea in the time of Tiberius Caesar, was the Son of him who is truly God; and we esteem him in the second place (χώρᾳ). And that we with reason honor the Prophetic Spirit in the third rank (τάξει), we shall hereafter shew.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Defending the Christians against the charge of atheism, he says: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1033',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'We bless the creator of all, through his Son Jesus Christ, and through the Holy Ghost.… We confess, indeed, that we are unbelievers in such pretended gods, but not of the most true God, the Father of righteousness and temperance, and of all other virtues, in whom is no mixture of evil. But we worship and adore Him, and his Son who came out from him, and has taught us respecting these things, and respecting the host of the other good angels who follow him, and are made like unto him; and [we worship and adore] the Prophetic Spirit; honoring them in reason and truth.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'ainst the charge of atheism, he says: Again he says, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1034',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'in the name of God the Father and Lord of all, and of our Saviour Jesus Christ, and of the Holy Spirit.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'But we worship and adore Him, and his Son who came out from him, and has taught us respecting these things, and respecting the host of the other good angels who follow him, and are made like unto him; and [we worship and adore] the Prophetic Spirit; honoring them in reason and truth." Justin also represents baptism as administered in the church, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1035',
        Father: 'Clement of Alexandria',
        Died_AD: 'c.150-215',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '(ἕν γὰρ ἄμφω, ὁ θεὸς.) Speaking of the Son, he describes him as',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Clement of Alexandria in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1036',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'There is one Father of the universe; there is also one Word of the universe; and one Holy Spirit, who is everywhere.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The following extracts from Clement contain very plain statements of the trinality in the Godhead: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1037',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Be propitious to thy children, O Teacher, Father, Chariot of Israel, Son and Father both One, O Lord',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The following extracts from Clement contain very plain statements of the trinality in the Godhead: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1038',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'They [the Monarchians, or Patripassians] assume that the number and disposition of the trinity is a division of the unity; whereas the unity deriving the trinity out of itself is not destroyed, but is administered by it (quando unitas, ex semet ipsa derivans trinitatem, non destruatur ab illa, sed administretur).… I who derive the Son not from a foreign source (aliunde), but from the substance of the Father,—a Son who does nothing without the will of the Father, and has received all power from the Father,—how is it possible that I destroy the Divine monarchy? On the contrary, I preserve it in the Son, delivered to him from the Father.… In this way, also, One is All, in that All are One; by unity of substance, that is. Whilst, nevertheless, the mystery of the economy (οἰκονομίας) is guarded, which distributes the unity into a trinity, placing in their order three [persons], the Father, the Son, and the Holy Ghost,—three, however, not in condition (statu), but in degree (gradu); not in substance, but in form; not in power, but in aspect; yet of one substance, and of one condition (status), and of one power.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'On the other side of the subject, namely the unity of essence, Tertullian is equally explicit. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1039',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that God the Father should have God the Son, in order that he himself may be God the Father; and that God the Son should have God the Father, that he himself may be God the Son. Yet it is one thing to have, and another thing to be',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'says Tertullian, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1040',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'But if we are not able to find solutions of everything that is required in the Scriptures, we ought not to seek another God than him who is God. For this is the highest impiety. But we should commit such things to God who made us, and gave us accurate knowledge because the Scriptures are perfect, since they were uttered (dictae) by the Word of God, and his Spirit.… In the name Christ [Anointed] is implied, He who anoints, He who is anointed, and the Unction with which the anointing is made. The Father anoints, but it is the Son who is anointed, in the Spirit, who is the unction; as the Word (Sermo) says by Isaiah, \'The Spirit of God is upon me, because he hath anointed me.\' … Man is a tempering together of the spirit and flesh, formed after the similitude of God, and shaped by his hands, that is by the Son, and Holy Spirit, to whom he also said: \'Let us make man.\' … There is one God the Father, in all and through all, and one Word, and one Son, and one Spirit, and one salvation to all who believe in Him.',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'The trinality in the Godhead is taught by Irenaeus, in the following statements. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1041',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The Church does nothing by angelic invocations or incantations, … but directing its prayers purely and openly to the Lord who made all things, and invoking the name of the Lord Jesus Christ, performs miracles for the benefit of mankind, but not for their seduction',
        Topic: 'Praying to Mary and the Saints',
        Subtopics: 'Invocation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Irenaeus testifies to the worship of Christ by the church, and against the Papal doctrine of saint-worship, in the following passage, which is only one of multitudes in his writings. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1042',
        Father: 'Hippolytus',
        Died_AD: 'c.170-235',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'I will not say two Gods, but one God, and two Persons. For the Father is one; but there are two Persons, because there is also the Son, and the third Person is the Holy Ghost.… The Word of God, Christ, having risen from the dead, gave therefore this charge to his disciples, \'Go and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost,\' showing that whosoever omits one of these, does not fully glorify God. For through the trinity, the Father is glorified. The Father willed, the Son wrought, the Holy Spirit manifested. All the scriptures proclaim this.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Having affirmed that Christ is the Word by whom all things were made, and having quoted the beginning of John\'s gospel in proof of this, he proceeds to say that, He then encounters the argument of the Noëtians, who charged the orthodox with belief in two Gods, because they maintained that the Father is God, and the Son is God, and replies: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1043',
        Father: 'Hippolytus',
        Died_AD: 'c.170-235',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The Word alone is God, of God himself. Wherefore he is God; being the substance of God. But the world is of nothing; wherefore it is not God. The world is liable to dissolution, also, when He who created it, so wills,',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'All the scriptures proclaim this." Hippolytus likewise affirms the deity of the Son, and carefully distinguishes between generation out of the Divine Essence, and creation from nothing. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1044',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Αὐτόθεος is God per se, God with the article. Wherefore the Saviour, in his prayer to the Father, says: \'That they may know thee, the only true God.\' But whatsoever is deified (deificatum) over and beside him who is denominated αὐτόθεος or God per se, by a participation and communion of that divinity, is not to be denominated God with the article, but more properly God without the article; which latter designation belongs to the First-Begotten of every creature, because inasmuch as he first attracted divinity to himself, he is more honourable than the other gods who exist besides himself; according as it is said: \'God the Lord of gods spake and called the earth.\'',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Origen in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1045',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'he is of a nature midway between that of the Uncreated, and that of all creatures,',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In his treatise against Celsus, he maintains that the second Person in the trinity is not to be numbered with the γενητά, or created existences, but Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1046',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'a world of spirits, who, as they are allied to the absolute deity by nature, are also by their communion with him deified, and raised superior to the limitations of a finite existence. By virtue of this divine life, the more exalted of these spirits may be denominated in a certain sense divine beings, gods.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'For Origen held to the existence of Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1047',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'affirmed that we are not to conceive of a natural necessity in the case of the generation of the Son of God, but, precisely as in the case of the creation, we must conceive of an act flowing from the divine will; but he must have excluded here all temporal succession of the different momenta. From this view of the subject, Origen was also led to object emphatically to the notion of a generation of the Son out of the essence of the Father.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Neander remarks that Origen Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1048',
        Father: 'Basil the Great',
        Died_AD: 'c.329-379',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'thought Origen\'s notion of the Holy Ghost not altogether sound.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'remarks Waterland, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1049',
        Father: 'Basil the Great',
        Died_AD: 'c.329-379',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the Holy Ghost is the first in the series of creatures, but it is peculiar to him to possess goodness by nature;',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'remarks Waterland, Redepenning, who we have seen is inclined to maintain the orthodoxy of Origen in respect to the deity of the second Person, remarks that in Origen\'s scheme, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1050',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the Holy Ghost is a creature in the literal sense of the term, the first creature made by the Father through the Son,',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'remarks Waterland, Redepenning, who we have seen is inclined to maintain the orthodoxy of Origen in respect to the deity of the second Person, remarks that in Origen\'s scheme, and that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1051',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The meaning and importance of Origenism, in the history of the doctrine of the trinity, does not lie in the intrinsic worth of the system, so much as in its connections, and relations, and general influence. If the system itself is followed out with rigour, it conducts to a deity who is involved in a constant process of developement,—a doctrine which is utterly incompatible with an immanent and eternal trinity in the Godhead. Its chief value consists in its connection with the antecedent trinitarianism of Tertullian and Irenaeus; first, by its frequent use of the term Son, as well as Logos, to denote the true personality of the second distinction, and, secondly, by its strenuous resistance of the Sabellian doctrine of only one Person, and its assertion of real hypostatical distinctions.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'We close this sketch of Origen\'s trinitarianism, by summing up in the words of Meier. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1052',
        Father: 'Eusebius',
        Died_AD: 'c.260-340',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'essence (ὁμοιούσιος) with the Father; he is',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Tradition vs. Scripture',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Eusebius in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1053',
        Father: 'Eusebius',
        Died_AD: 'c.260-340',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'But the essence of the human soul is',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Tradition vs. Scripture',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Eusebius in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1054',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the Son is begotten out of the essence of the Father, God of God, Light of Light, very God of very God (θεὸν ἀληθτνὸν [ὁ θεὸς of Origen]), begotten not created (γεννηθέντα οὐ ποιηθέντα), consubstantial with the Father (ὁμοούσιον τῷ πατρὶ).',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'These mid-way statements were rejected by the council, and it was laid down as the scriptural doctrine to be universally received, that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1055',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'God of God, begotten and not created,',
        Topic: 'The Trinity',
        Subtopics: 'Homoousios',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'These mid-way statements were rejected by the council, and it was laid down as the scriptural doctrine to be universally received, that This last important clause was added to the preceding statement that the Son is Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1056',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'all of which the Nicene theologians maintained to be literal and not metaphorical terms, and descriptive of the eternal and metaphysical relations of the second Person, they technically distinguished from that of creation, by the clause:',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Origen in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1057',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that a created thing is external to the nature of the being who creates; but a generation is the proper offspring of the nature. The Son, not being a creation from nothing, but proper to the Father\'s substance, always is. For since the Father always is, whatever is proper to His substance must always be; and this is his Word and his Wisdom. And that creatures should not be in existence, does not disparage the Creator,—for He has the power of framing them out of nothing when he wills,—but for the Son not to be ever with the Father is a disparagement of the perfection of his substance.',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'he says, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1058',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'In another place, Athanasius employs the following phraseology to teach a necessity of existence in the Son, that is equal to that of the Father:',
        Topic: 'The Trinity',
        Subtopics: 'Eternal Generation',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Athanasius in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1059',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'and employed to denote the relation existing between the second and the first hypostasis in the trinity, the Nicene theologians are not full in their statements, and did not pretend to be. A complete definition of the term would, in their judgment, involve an explanation of the mystery of the trinity. They held that an exhaustive comprehension of the mode in which the Person subsists in the Essence is possible only to the Infinite Mind. The Trinal Unity is self-contemplative, and self-comprehending. Only God can comprehend the Godhead. Athanasius, in his Epistle to the Monks, written about 358, thus expresses himself respecting the mysteriousness of the trinity.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Athanasius in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1060',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The Patristic statements, consequently, respecting the meaning of the term',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Cyril of Alexandria in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1061',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'are generally negative. Says Cyril,',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Cyril of Alexandria in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1062',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'If asked to define the trinity, we can only say, it is not this or that.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Wherefore, for this reason, as perceiving this, and able to find it out, I have written, knowing that to the faithful, the detection of error is a sufficient information wherein truth consists.generationHow the Father begat the Son, we profess not to tell; only we insist upon its not being in this manner, or that." Says Augustine, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1063',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'All we can know about the divine nature is, that it is not to be known.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'ind it out, I have written, knowing that to the faithful, the detection of error is a sufficient information wherein truth consists.generationHow the Father begat the Son, we profess not to tell; only we insist upon its not being in this manner, or that.If asked to define the trinity, we can only say, it is not this or that." Says John of Damascus, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1064',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'I bow my knees unto the Father of our Lord Jesus Christ, of whom the whole family in heaven and earth is named',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Athanasius interprets the text: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1065',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'throws light upon the doctrine of the natural and eternal Sonship of the second Person, as held and maintained against the Arians, who denied it. There are two senses, in which the Scripture employs the word son. The first is found in passages like Deuteronomy, 13:18, and John, 1:12:',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Athanasius in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1066',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'consisting of a body and a soul, are all μίας φύσεως καὶ οὐσίας, of one nature or essence; but we are many persons.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'says Athanasius, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1067',
        Father: 'Theodoret',
        Died_AD: 'c.393-466',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'taught that the Son is God,—in every respect, and according to essence, like the Father; and that the Holy Spirit is not a sharer in these prerogatives, but a minister and servant.',
        Topic: 'The Trinity',
        Subtopics: 'Homoousios',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Of this man, Sozomen remarks, that he Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1068',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'As to those who receive all else that was defined at Nice, but doubt about consubstantiality only, we must not feel as towards enemies.… for in confessing that the Son is from the substance of the Father, and not of other subsistence (ἐκ τῆς ὀυσίας τοῦ πατρὸς εἶναι, καὶ μὴ ἐξ ἑτέρας ὑποστάσεως τόν υἵον), they are not far from receiving the phrase ὁμοούσιον also.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Athanasius employs the two terms as equivalents. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1069',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Hypostasis (ὑπόστασις) is substance (ὀυσία), and means nothing else than simple being.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Again, he remarks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1070',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'he also held, as did the Arians, to be a synonyme with',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER III: → CHAPTER IV:',
        Notes:
            'Shedd cites Athanasius in his History of Christian Doctrine (CHAPTER III: → CHAPTER IV:).'
    },
    {
        ID: 'FC1071',
        Father: 'Leo the Great',
        Died_AD: 'c.400-461',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'of Jesus Christ, as distinguished from the',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER IV: → CHAPTER V:',
        Notes:
            'Shedd cites Leo the Great in his History of Christian Doctrine (CHAPTER IV: → CHAPTER V:).'
    },
    {
        ID: 'FC1072',
        Father: 'Leo the Great',
        Died_AD: 'c.400-461',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that compose it, is a theanthropic person. Says Leo the Great:',
        Topic: 'Christology',
        Subtopics: 'Two Natures',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER IV: → CHAPTER V:',
        Notes:
            'Shedd cites Leo the Great in his History of Christian Doctrine (CHAPTER IV: → CHAPTER V:).'
    },
    {
        ID: 'FC1073',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'signify the clothing of the fallen spirit in a material body. That the narrative is to be explained in this manner, and not to be understood literally, is plain, says Origen, to every one who penetrates into the real meaning of Scripture, and takes worthy views of the Divine Being. Such allegorical costume for the higher truths is not strange; it is found in the Greek symbolism. Plato\'s myths of Poros and Penia, in the Symposium, have much similarity with this Mosaic account of the fall. Origen also interprets the language of the apostle Paul respecting the creation',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            'Shedd cites Origen in his History of Christian Doctrine (BOOK FOURTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1074',
        Father: 'Jerome',
        Died_AD: 'c.347-420',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that souls were created of old by God, and kept in a treasury;',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            'Jerome denominates it a stulta persuasio to believe Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1075',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'God saw everything that he had made, and behold it was very good.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            'Augustine3 opposes the doctrine of a fall in a pre-existent state, as contradicting the Scripture statement that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1076',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the soul of man, like the shoot of a tree, is drawn out (deducta) into a physical progeny from Adam the parent stock.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            '19), Tertullian remarks that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1077',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'both substances (body and soul) are conceived, finished, and perfected together;',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            '27), in this same tract, he asserts that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1078',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'says Augustine (Ep. CXC, Ad Optatum),',
        Topic: 'The Sufficiency of Scripture',
        Subtopics: 'Sola Scriptura',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            'Shedd cites Augustine in his History of Christian Doctrine (BOOK FOURTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1079',
        Father: 'Jerome',
        Died_AD: 'c.347-420',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Ecce volo ut illa sententia mea sit, sed nondum esse confirmo.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FOURTH: → CHAPTER I:',
        Notes:
            'That he was not averse to Creationism, provided the problem of sin could be solved in a way to accord with what he believed to be the teaching of Scripture and the Christian experience, is evident from the following remark which he makes respecting this theory in his letter to Jerome: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1080',
        Father: 'Clement of Alexandria',
        Died_AD: 'c.150-215',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'to believe or to disbelieve is as much at the command of our will as to philosophize or not to philosophize.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Clement of Alexandria asserts that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1081',
        Father: 'Clement of Alexandria',
        Died_AD: 'c.150-215',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Man, like every other spiritual being, can never lose the power of arbitrary choice. By means of this power, noble minds, at all times, here and hereafter, aided by that Divine Power which is indispensable to success, are lifting themselves up from ignorance and deep moral corruption, and are drawing nearer to God and the truth.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Clement of Alexandria asserts that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1082',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'As the physician furnishes health to that body which synergizes towards health [by a recuperative energy of its own], so God furnishes eternal salvation to those who synergize towards the knowledge and obedience of the truth.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'he remarks, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1083',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'not only generate their children, but also imbue them; and they who are born are not merely the children, but the pupils, of their parents; and they are urged to the death of sin, not so much by natural connection (natura), as by training. For illustration, if a man apostatizing from Christianity should take up the worship of idols, would he not teach the children that should be begotten, to worship demons and offer sacrifice to them? This is what Adam did when he apostatized from God.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'says Origen, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1084',
        Father: 'Cyril of Jerusalem',
        Died_AD: 'c.315-386',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'When we come into the world we are sinless (ἀναμάρτητοι), but now we sin from choice.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Cyril of Jerusalem makes the following statements respecting original sin: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1085',
        Father: 'Cyril of Jerusalem',
        Died_AD: 'c.315-386',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Where God first sees a good conscience there he bestows the saving seal.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Cyril of Jerusalem makes the following statements respecting original sin: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1086',
        Father: 'Cyril of Jerusalem',
        Died_AD: 'c.315-386',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'We did not sin before our souls came into the world; but coming into it free from evil, we transgress by the choice of our mind. There is no kind of souls that are either sinful or righteous by nature, but that we are either the one or the other proceeds only from free choice.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Cyril of Jerusalem makes the following statements respecting original sin: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1087',
        Father: 'Cyril of Alexandria',
        Died_AD: 'c.376-444',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The sentence of death threatened against Adam extended to him and all his posterity, even unto those who had not sinned as Adam did when he disobeyed God by eating the forbidden fruit.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'makes the following statements respecting original sin: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1088',
        Father: 'Chrysostom',
        Died_AD: 'c.347-407',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'It is not unbefitting (οὐδὲν ἀπεικός) that from that man who sinned, and thereby became mortal, there should be generated those who should also sin, and thereby become mortal; but that by that single act of disobedience another being is made a sinner, what reason is there in this? No one owes any thing to justice, until he first becomes a sinner for himself (οἴκοθεν). What, then, is the meaning of the word ἁμαρτολοὶ, in the phrase \'were made sinners?\' It seems to me, to denote liability to suffering and death.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In his Commentary upon Romans 5, Chrysostom thus expresses his views. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1089',
        Father: 'Chrysostom',
        Died_AD: 'c.347-407',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The phrase \'it is not of him that willeth, nor of him that runneth\' does not denude man of power altogether, but indicates that the whole power is not of man. Assisting grace is needed from above. For, it is necessary that the man himself should both will and run; but he is to be courageous (θαῤῥεῖν) and constant [in well doing], not by his own efforts, but through God\'s loving kindness.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In his 16th Homily on Romans, his exegesis is as follows: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1090',
        Father: 'Chrysostom',
        Died_AD: 'c.347-407',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'it is necessary for us first to choose goodness, and when we have chosen it, then God introduces (εἰσαγει) goodness from himself.… It is our function to choose beforehand, and to will, but it is God\'s function to finish and bring to completion.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In his 16th Homily on Romans, his exegesis is as follows: Again, Chrysostom remarks, that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1091',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Why should the age of innocency be in haste to obtain remission of sin?',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'His well-known plea for the delay of paedo-baptism rests upon the comparative innocency of infancy. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1092',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Some things are by virtue of the divine compassion, and some things are by virtue of our agency.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Tertullian at times, also, employs phraseology that looks towards the synergistic theory of regeneration. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1093',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'And thus stones shall become the children of Abraham, if they be formed by the faith of Abraham, and the progeny of vipers shall bring forth the fruits of repentance, if they spit away the poison of their malignity. But this involves the energy of divine grace, more powerful than that of nature, and which holds in subjection to itself that free power of will within us which is denominated αὐτεξούσιον.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'In his tract De Anima, Tertullian, with allusion to Scripture phraseology, remarks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1094',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'is of God. In him we live, in him we have strength. Our heart merely lies open and thirsts. In proportion as we bring a recipient faith, do we drink in the inflowing grace.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Roman Catholic',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'says Cyprian, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1095',
        Father: 'Cyprian',
        Died_AD: 'c.200-258',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'has committed no sin. He has only contracted the contagion of death from his progenitor, and hence remission of sin is more easy in his case, because it is not his own but another\'s sin that is remitted to him.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Roman Catholic',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'he remarks, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1096',
        Father: 'Ambrose',
        Died_AD: 'c.340-397',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Adam existed (fuit), and we all existed in him; Adam perished, and all perished in him.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Quoting Romans 5:12, which in the version of his day was rendered he remarks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1097',
        Father: 'Hilary of Poitiers',
        Died_AD: 'c.315-368',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '\'In whom all sinned,\'—thus it is evident that all sinned in Adam, as if in a mass; for having corrupted by sin those whom he begat, all are born under sin. Wherefore we all are sinners from him (ex eo), because we all are [men] from him.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Hilary of Poitiers in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1098',
        Father: 'Ambrose',
        Died_AD: 'c.340-397',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The apostle says, \'Whom he foreknew, them he also predestinated:\' for he did not predestinate before he foreknew, but to those whose merit he foreknew, he predestinated the rewards of merit.',
        Topic: 'Predestination',
        Subtopics: 'Election',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'The following passages from Ambrose illustrate his vacillation. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1099',
        Father: 'Ambrose',
        Died_AD: 'c.340-397',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The will of man is brought into a state of recipiency (praeparatio) by God. For that God may be honored by a holy will is through God\'s grace.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'The following passages from Ambrose illustrate his vacillation. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1100',
        Father: 'Hilary of Poitiers',
        Died_AD: 'c.315-368',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'In preserving our righteousness, unless we are guided by God, we shall be inferior through our own nature. Wherefore, we need to be assisted and directed by his grace in order to attain the righteousness of obedience.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'The following passages indicate his views. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1101',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'It is nowhere said that God believes all things in us. Our faith, therefore, is our own; but the good works that we perform are of him who gives the Spirit to those who believe … It is ours to believe and to will; but it is his to give, through his Spirit, to those who believe and will, the power of performing good works.… God gives his holy Spirit to one whom he foreknows will believe, so that by performing good works he may attain eternal life.',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'For example, in his Exposition of certain points in the Epistle to the Romans he remarks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1102',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'not with another\'s irons, but by my own iron will. My will the enemy held, and thence had made a chain for me, and bound me. For of a perverse will came lust; and a lust yielded to becomes custom; and custom not resisted becomes necessity (necessitas). By which links, as it were, joined together as in a chain, a hard bondage held me enthralled.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'he says, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1103',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'was able to make man so that he should not be able to sin; but he chose rather to make him so that it should lie in his power to sin, if he would, and not to sin, if he would not; forbidding the one, enjoining the other; that it might be to him, first, a merit not to sin, and afterwards a just reward to be unable to sin. For in the end, he will make all his saints to be without power to sin.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'he remarks, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1104',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Velle et nolle, propriae voluntatis est,',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Persistency in the existing determination, and not a capricious departure into another determination, is the token of true rational liberty. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1105',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '—upon them who were not interfered with, and were left to their own self-will, severe and exact justice; upon them whose obstinate and hostile self-will was overcome by the Holy Spirit, unmerited pity and compassion. The ground and reason of this selection of only a portion of mankind, according to Augustine, is God\'s wise good-pleasure, and not a foreseen faith upon the part of the individual man. For faith itself is a gift of God. It is the product of grace, and grace results from the unconditional decree.2 As the mere consequent of electing mercy, faith can no more determine the divine decree of election, than the effect can determine its cause.',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Augustine in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1106',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'is the preparation for grace, but grace is the gift itself.',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'says Augustine, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1107',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'God elected us in Christ before the foundation of the world, predestinating us to the adoption of sons, not because he saw that we should become holy and spotless through ourselves, but he elected and predestinated us that we might become so. But he did this according to the good pleasure of his will; that man might not glory in his own will, but in the will of God towards him.',
        Topic: 'Predestination',
        Subtopics: 'Election',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'says Augustine, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1108',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'When God wills to save any one, no will of man resists him.',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'By this he meant, not that the human will is converted unwillingly or by compulsion, but that divine grace is able to overcome the utmost obstinacy of the human spirit. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1109',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'God our Saviour will have all men to be saved, and to come unto the knowledge of the truth',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'In answer to the objection urged against the doctrine of unconditional election, according to which it is impossible for any but the elect to be saved, drawn from the text, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1110',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'It is said that he wills all men to be saved, that it may be understood that predestination is no respecter of persons, but that all classes, ages, and conditions of mankind are among the elect.',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            '2:4), Augustine explains this passage to mean: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1111',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'In the day of judgment, the consciences of the heathen will \'excuse\' them (Rom. 2:15) only to the degree that they will be punished more mildly, in case they have been a law unto themselves, and have obeyed it in some measure. Fabricius will be less severely punished than Catiline; not because Fabricius is good, but because he was less wicked than Catiline. Fabricius was less sinful than Catiline, not because he possessed true holiness, but because he did not depart so far from true holiness.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Arguing against Julian, who was a much more able defender of Pelagianism than Pelagius himself, he remarks: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1112',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'when a heathen clothes the naked, binds up the wounds of the infirm, or endures torture rather than give false testimony?',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'objects Julian, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1113',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'there is no middle place; so that he who is not with Christ, must be with the devil.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Yet he is explicit in asserting that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1114',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The efficient cause of an evil will is not to be sought for.',
        Topic: 'Original Sin',
        Subtopics: 'Bondage of the Will',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'The caption of the seventh chapter of the twelfth book of the De Civitate Dei runs as follows: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1115',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'If sin, says Julian, is from will, then it is an evil will that produces sin; if from nature, then an evil nature. I quickly reply: Sin is from will. Then he asks whether original sin also [is from will]? I answer, certainly, original sin also; because this too was transmitted (seminatum est) from the will of the first man, that it might both be in him, and pass over to all.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Thirdly, Augustine expressly asserts that all sin, both original and actual, is voluntary. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1116',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'In vain, therefore, do you imagine that there is no guilt (delictum) in infants, for the reason that guilt cannot be without voluntariness, and there is no voluntariness in infants. This is true, so far as individual transgression (proprium cujusque peccatum) is concerned; but not so far as concerns the original contagion of the first [Adamic] sin. But if this Adamic sin is a nullity, infants would not be involved in any evil, and certainly would not be exposed to any species of evil, either of body or soul, under the government of a perfectly just God. The guilt that is in original sin, therefore, takes its origin from the sinful will of the first pair (priorum hominum). Thus, neither original nor individual sin can originate but from a wrong will.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Hence, infants do not, at their birth, originate the sinful will which they have; but Adam in that time of his apostasy committed that great common sin (magnum illum peccatum) with a free will." Again, in this treatise Contra Julianum, he says: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1117',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'sin is an evil so voluntary, that there can be no sin but what is voluntary; and this is so very manifest, that none of the learned few or the unlearned many ever dissent. In fine, if we do not perform evil with our will, then ought no person to be reproved or admonished; but if you deny this fact, the Christian law and the discipline of every religion must be set aside.',
        Topic: 'Original Sin',
        Subtopics: 'Bondage of the Will',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Thus, neither original nor individual sin can originate but from a wrong will." In his treatise De Vera Religione, Augustine remarks that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1118',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'men will excuse themselves by saying, \'Why should we be blamed if we live ill, since we have not received grace to live well?\'',
        Topic: 'Original Sin',
        Subtopics: 'Bondage of the Will',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Augustine in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1119',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Those who live ill cannot truly say that they are not to blame; for if they do no ill, they live well. But if they live ill, it proceeds from themselves, either from their original evil, or from that which they have themselves added to it. If they are vessels of wrath, let them impute it to themselves as being formed out of that mass (massa) which God has justly condemned for the sin of that one man, in whom all men have sinned.… Every sinner is inexcusable, either by his original sin, or because he has added to it of his own will, whether knowingly or ignorantly; for even ignorance itself is without doubt a sin in those who have chosen not to know; and in those who have not been able [to know], it is the punishment of sin. The just judgment of God does not spare even those who have not heard [the law]: \'For as many as have sinned without law, shall also perish without law\' (Rom. 12). And although they may seem to have an excuse for their disobedience, yet God does not admit this excuse, because he knows that he made man upright and gave him the rule of obedience, and that it is only by the abuse of free will that sin originated and passed over to the posterity.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'In fine, if we do not perform evil with our will, then ought no person to be reproved or admonished; but if you deny this fact, the Christian law and the discipline of every religion must be set aside.men will excuse themselves by saying, \'Why should we be blamed if we live ill, since we have not received grace to live well?\' " To this he answers: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1120',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The fathers shall not be put to death for the children, neither shall the children be put to death for the fathers: every man shall be put to death for his own sin,',
        Topic: 'Original Sin',
        Subtopics: 'Bondage of the Will',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            '24:16: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1121',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'teach that the human will has a certain liberty sufficient for attaining morality (civilem justitiam), and choosing things that appear reasonable. But it has not the power, without the Spirit of God, to attain holiness or spiritual righteousness, because the carnal man cannot (οὐ δύναται) know spiritual things (1 Cor. 2:14). Augustine says this in the same words (Hypognosticon, lib. iii.), \'We acknowledge that free will is in all men; that it has indeed a rational judgment by means of which it is able to begin and finish, without God\'s grace, not those things which pertain to God, but those works that relate to this present life,—the good as well as the bad. The good, I say; meaning those which are in their place right and proper: e.g.: to choose to work in the field, to choose to eat and drink, to choose to have a friend, to choose to have clothes, to choose to build a house, to marry a wife, to learn an art, or whatever allowable and proper thing it may be that pertains to the present life.\' The churches also condemn the Pelagians and others who teach that without the Holy Spirit, by natural powers (naturae viribus) alone, we are able to love God supremely.',
        Topic: 'Original Sin',
        Subtopics: 'Synergism',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER VI: → CHAPTER VII:',
        Notes:
            'says the Augsburg Confession, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1122',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'in the choice and working of that which is good, not only act passively, but actively also (regeneratos in boni electione et operatione, non tantum agere passive, sed active). For they are acted upon by God, that they themselves may act what they do act (aguntur enim a Deo, ut agant ipsi, quod agant). Rightly does Augustine adduce the fact that God is styled our helper (adjutor). But no one can be helped, except as there is activity in him (nequit autem adjuvari, nisi is, qui aliquid agit). The Manichaeans despoil man of all activity, and make him as a stock or stone.',
        Topic: 'Predestination',
        Subtopics: 'Election',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER VI: → CHAPTER VII:',
        Notes:
            'says this creed, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1123',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Although there is the greatest diversity in the degrees in which grace is bestowed in accordance with the Divine will, yet the Holy Spirit confers, or at least is ready to confer, upon all and each to whom the word of faith is ordinarily preached, as much grace as is sufficient for generating faith and carrying forward their conversion in its successive stages. Thus, sufficient grace for faith and conversion is allotted not only to those who actually believe and are converted, but also to those who do not actually believe, and are not in fact converted.… So that there is no decree of absolute reprobation.',
        Topic: 'Predestination',
        Subtopics: 'Irresistible Grace',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER VII: → CHAPTER VIII:',
        Notes:
            'This theory is presented in the following extract from the Confession: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1124',
        Father: 'Polycarp',
        Died_AD: 'c.69-155',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Christ is our Saviour; for through grace are we righteous, not by works; for our sins, he has even taken death upon himself, has become the servant of us all, and through his death for us our hope, and the pledge of our righteousness. The heaviest sin is unbelief in Christ; his blood will be demanded of unbelievers; for to those to whom the death of Christ, which obtains the forgiveness of sins, does not prove a ground of justification, it proves a ground of condemnation.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Polycarp († 168), the pupil of John, writes in his Epistle to the Philippians: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1125',
        Father: 'Ignatius',
        Died_AD: 'c.35-108',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Our Lord Jesus Christ suffered himself to be brought even to death for our sins; … let us, therefore, without ceasing, hold steadfastly to him who is our hope, and the earnest of our righteousness, even Jesus Christ, \'who bare our sins in his own body on the tree.\'',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Ignatius in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1126',
        Father: 'Ignatius',
        Died_AD: 'c.35-108',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'who gave himself to God, an offering and sacrifice for us.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'In one passage, he speaks of Christ as the One Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1127',
        Father: 'Barnabas',
        Died_AD: 'c.70-130',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'In Barnabas, the pupil of Paul, we find a clear expression of the atoning agency of the Redeemer. Such phraseology as the following contains the doctrine of justification as distinguished from sanctification:',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Barnabas in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1128',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Clement of Rome, a disciple of Paul, in his First Epistle to the Corinthians speaks, generally, more of Christ\'s work than of other parts of the Christian system, and dwells particularly upon his death. The view of Christ\'s sufferings, he says, consumes pride, teaches us humility, and draws us to the death of penitence (c. 7). Hence it is a chief sign and duty of a Christian continually to have the death of Christ before his eye. His meaning in this, says Dorner, is not merely that Christ has presented us an example of humility and patience, though this thought is not foreign to Clement (c. 16); but his death is the principle, or efficient cause of true repentance,—i.e., works that repentance which in faith receives actual forgiveness of sins. For',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Clement of Rome in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1129',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            '(c. 49). Every explanation of these passages, continues Dorner, is forced, which does not find in them the idea of vicarious substitution, and this not merely in the sense of a subjective disposition, like that which led Christ to suffer for the good of others, but an objective work producing objective results, in reference to the Divine nature and government. Hence, the name so frequently given to Christ in the Epistle to the Hebrews of',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Clement of Rome in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1130',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'is very common in Clement. The following extracts exhibit the distinctness with which Clement discriminated justification from sanctification:',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Clement of Rome in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1131',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The Word of God [the Logos], omnipotent and not wanting in essential justice, proceeded with strict justice even against the apostasy or kingdom of evil itself (apostasiam), redeeming from it (ab ea) that which was his own originally, not by using violence, as did the devil in the beginning, but by persuasion (secundum suadelam), as it became God, so that neither justice should be infringed upon, nor the original creation of God perish.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'As an illustration of his sentiments, we quote a passage from the first chapter of the fifth book of his important work, Adversus Haereses: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1132',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'He that is not against us, is for us.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'In these instances, in which the difference between two writers is owing to further expansion, and not to intrinsic contradiction in opinions, the text applies, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1133',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'spoken of in this extract, by which the method of salvation is limited, is plainly an attribute in the Divine Nature, and not a mere claim of the Devil upon either man or God which requires satisfaction. The two attributes of omnipotence and justice are exhibited side by side, and the latter limits the former, by virtue of its necessary moral character. The former is merely a natural attribute, and unallied with a moral one like justice, or still more if opposed to it, would not be the attribute of a holy and good Being. Isolated omnipotence is isolated force, and as such belongs properly to the pantheistic conception of the Deity. In the theistic conception, all the natural attributes are regulated by the moral, and cannot be regarded as operating in isolation from each other, or in opposition to each other. This Irenaeus clearly teaches, in saying that the',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Irenaeus in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1134',
        Father: 'Irenaeus',
        Died_AD: 'c.130-202',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Justice, in the scheme of Irenaeus, stands between the physical attributes of infinity, omnipotence, etc., and the ethical attributes of compassion and love, as a protector and watch. For this reason, God will and can accomplish no work that is spiritual in a merely physical manner; he must win over man by the manifestation of that which is spiritual,—that is, by the highest and fullest possible exhibition of his love. But love is of two kinds, active and passive; the former manifests itself by doing something to its object, the latter by suffering something for it. The highest and fullest manifestation of love would consequently include the passive form of the affection, as well as the active form,—an endurance namely, of suffering in behalf of the object of benevolence, if suffering is necessary from the nature of the case. But suffering is absolutely necessary, because now that sin and guilt have come into the world divine justice cannot be satisfied except by penal infliction. Consequently the manifestation of the love of God takes on a passive as well as active form, and vicariously bears the penalty of guilt in the place of the criminal.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'We conclude this sketch of the opinions of Irenaeus with a paraphrase and expansion of Dorner\'s summing up. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1135',
        Father: 'Basil the Great',
        Died_AD: 'c.329-379',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'admitted no such thing as objective justification in the sight of God, or forgiveness of sin in the sense of deliverance from the guilt and punishment of sin. Every sin, whether committed before or after faith in the Redeemer, or baptism, must, according to his scheme, be in like manner expiated by the sufferings of the individual himself.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Neander remarks that Basilides Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1136',
        Father: 'Basil the Great',
        Died_AD: 'c.329-379',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'is employed in this statement of the opinions of Basilides, it is plain from the fact that a forensic justification is excluded, that it can be employed only in the sense of purification. Suffering is disciplinary only. The scheme of Basilides did not recognize sin in the form of guilt, and thereby related to law and justice. It was evil, disharmony, corruption, and bondage; but not a crime originated by the free will of a responsible creature, distinct from, and accountable to his creator. The',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Basil the Great in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1137',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'If it had not been conducive to the conversion of sinners to employ suffering, never would a compassionate and benevolent God have inflicted punishment upon wickedness.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'In his Homilies upon Ezekiel he makes the following statement: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1138',
        Father: 'Clement of Alexandria',
        Died_AD: 'c.150-215',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The deep corruption of mankind fills God, whose compassion for man is as unlimited as his hatred towards evil, not with anger, for he is never angry, but with the tenderest and most pitiful love. Hence he continually seeks all men, whom he loves for their own sake and their resemblance to God, as the bird seeks her young who have fallen from the nest. His omnipotence, to which nothing is impossible, knows how to overcome all evil, and convert it into good. He threatens, indeed, and punishes, but yet only to reform and improve; and though in public discourse the fruitlessness of repentance after death be asserted, yet hereafter not only those who have not heard of Christ will receive forgiveness, but it may be hoped that the severer punishment which befalls the obstinate unbelievers will not be the conclusion of their history. For man, like every other spiritual being, can never lose his free will. By means of this power, at all times, here and hereafter, noble minds, aided by that divine power which is indispensable to success, are lifting themselves up from ignorance and deep moral corruption, and are drawing nearer in greater or less degree, to God and the truth.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Clement of Alexandria, the teacher of Origen, makes the following representations, according to Redepenning. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1139',
        Father: 'Athanasius',
        Died_AD: 'c.296-373',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the first and principal ground of the Logos\' becoming man was that the condemnation of the law, by which we are burdened with guilt and eternal punishment, might be removed by the payment of the penalty.',
        Topic: 'The Trinity',
        Subtopics: 'Tri-personality',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Thus beholding both the increasing depravity of men, and their condemnation to death, he had compassion upon them, and assumed a body not from any necessity of nature (φύσεως ἀκολουθίᾳ), for his essence is incorporeal." In another place, in this treatise upon the Incarnation, he makes the statement that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1140',
        Father: 'Eusebius',
        Died_AD: 'c.260-340',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Christ took sin upon his own body. He who died for us was no insignificant (μικρὸς) creature, he was no mere animal victim (οὐκ ἦν πρόβατον αἰσθητὸν), he was no mere man, he was not an angel, but he was God incarnate. The iniquity of us sinners was not so great as the righteousness of him who died for us; the sins we have committed are not equal to the atonement made by him who laid down his life for us.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'He thus expresses himself. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1141',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Our Lord did not indeed transfer sin itself into his flesh as if it were the poison of the serpent, but he did transfer death; so that there might be, in the likeness of human flesh, the punishment of sin without its personal guilt, whereby both the personal guilt and punishment of sin might be abolished (solveretur) from human flesh.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'he says, In another place, alluding to our Lord\'s comparison of his own crucifixion with the lifting up of the serpent by Moses, Augustine thus expresses himself: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1142',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'by being made to include it. The following passage from his treatise against Julian is in point.',
        Topic: 'Justification by Faith Alone',
        Subtopics: 'Sola Fide',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Augustine in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1143',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'According to the Reformed symbols, justification rests only upon remission of sins, and remission of sins only upon the atonement of Christ. To implant a principle of love, is no part of justification. It is with reference to this occasional confusion of the two constituent parts of redemption, and the attribution to one of what belongs to the other, that Calvin makes the following remark:',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'Shedd cites Augustine in his History of Christian Doctrine (BOOK FIFTH: → CHAPTER I:).'
    },
    {
        ID: 'FC1144',
        Father: 'Gregory of Nazianzus',
        Died_AD: 'c.329-390',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'can be extinguished only by a penal offering to justice. But it would contradict the idea of justice, if for the sin of a rational being like man, the death of an irrational animal should be accepted as a sufficient atonement. Hence, a man must be offered as the sacrifice for man; so that a rational victim may be slain for a rational criminal. But how could a man, himself stained with sin, be an offering for sin? Hence a sinless man must be offered. But what man descending in the ordinary course would be free from sin? Hence, the Son of God must be born of a virgin, and become man for us. He assumed our nature without our corruption (culpa). He made himself a sacrifice for us, and set forth (exhibuit) for sinners his own body, a victim without sin, and able both to die by virtue of its humanity, and to cleanse the guilty, upon grounds of justice.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'he says, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1145',
        Father: 'Gregory of Nazianzus',
        Died_AD: 'c.329-390',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'It is not indeed expressly said that the sacrifice is offered to God, but this is implied in the conception of a sacrifice. Not in the devil consequently (though Gregory cannot indeed altogether get rid of the notion of a devil), but only in God, does the cause lie why Jesus must die for the sin of man.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK FIFTH: → CHAPTER I:',
        Notes:
            'even Baur, with all his determination to find the doctrine of Satan\'s claims in the Catholic soteriology, makes the following remark upon the passage from the Moralia just quoted: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1146',
        Father: 'Cyril of Jerusalem',
        Died_AD: 'c.315-386',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'You have indeed most plainly proved,',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'We meet with phraseology in the second book of the Cur Deus Homo?, upon this point, that is strikingly like that which we have noticed in Cyril of Jerusalem.2 Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1147',
        Father: 'Cyril of Jerusalem',
        Died_AD: 'c.315-386',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that the life of this man is of so sublime, and so precious a nature as to suffice for satisfying what is due to justice for the sins of the whole world, and infinitely more.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'We meet with phraseology in the second book of the Cur Deus Homo?, upon this point, that is strikingly like that which we have noticed in Cyril of Jerusalem.2 says the pupil with whom the dialogue is carried on, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1148',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the opinion of Aquinas is more pertinent, fit and convenient when he disputed than it was when not disputing.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'In this controversy, the soteriology of the adherents of Aquinas is more in harmony with the Protestant view and feeling; so that we might reverse what Melanchthon remarks of Augustine, and say, that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1149',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'The term acceptilatio, or accepti latio, is borrowed from the Roman law. In the Pandects of Justinian, it is defined to be',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER IV: → CHAPTER V:',
        Notes:
            'Shedd cites Justin Martyr in his History of Christian Doctrine (CHAPTER IV: → CHAPTER V:).'
    },
    {
        ID: 'FC1150',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'and in the Institutes of Justinian, it is called',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER IV: → CHAPTER V:',
        Notes:
            'Shedd cites Justin Martyr in his History of Christian Doctrine (CHAPTER IV: → CHAPTER V:).'
    },
    {
        ID: 'FC1151',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Primarily, the term does not belong to the province of criminal, but of commercial law. A creditor is an absolute owner of his own property, and if he pleases to discharge his debtor from his obligation to pay the debt which he owes him, he can do so by a word without any literal payment being made. He can call the debt paid, and it is paid. Or he can cancel the entire debt upon the payment of a part only. This arbitrary and optional acceptance of nothing for something, or of a part for the whole of a debt, is',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER IV: → CHAPTER V:',
        Notes:
            'Shedd cites Justin Martyr in his History of Christian Doctrine (CHAPTER IV: → CHAPTER V:).'
    },
    {
        ID: 'FC1152',
        Father: 'Ambrose',
        Died_AD: 'c.340-397',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the soul is separated from the body at death, and after the cessation of the earthly life is held in an ambiguous condition (ambiguo suspenditur), awaiting the final judgment.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Ambrose taught that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1153',
        Father: 'Ambrose',
        Died_AD: 'c.340-397',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'the period (tempus) which intervenes between the death and the final resurrection of man, contains souls in secret receptacles, who are treated according to their character and conduct in the flesh.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Ambrose taught that Augustine remarks that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1154',
        Father: 'Gregory of Nazianzus',
        Died_AD: 'c.329-390',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'believed that men do not receive their full reward till after the resurrection of the body.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Ambrose taught that Augustine remarks that Hagenbach remarks, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1155',
        Father: 'Jerome',
        Died_AD: 'c.347-420',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'in the world of woe. Augustine, in the earlier part of his Christian life, was somewhat inclined to the spiritualizing view of the Alexandrine School; but afterwards defended the more sensuous theory, though being careful to clear the doctrine of gross and carnal additions. Chrysostom asserted the identity of the two bodies, but directs particular attention to the Pauline distinction of a',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER I: → CHAPTER II:',
        Notes:
            'Shedd cites Jerome in his History of Christian Doctrine (CHAPTER I: → CHAPTER II:).'
    },
    {
        ID: 'FC1156',
        Father: 'Gregory of Nazianzus',
        Died_AD: 'c.329-390',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Gregory\'s doctrine with the earlier, and more spiritual notions concerning the efficacy of the purifying fire of the intermediate state, we may adopt the statement of Schmidt, that \'the belief in a lasting desire after a higher degree of perfection, which death itself cannot quench, degenerated into a belief in purgatory.\'',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Shedd cites Gregory of Nazianzus in his History of Christian Doctrine (CHAPTER II: → CHAPTER III:).'
    },
    {
        ID: 'FC1157',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'there is perfect happiness beyond the grave, for those who have in this world begun to enjoy it, and this is by no means different from that which we may here at any time begin to possess. We do not enter into this state of happiness, merely by being buried. Many will seek happiness in the future life, and in the infinite series of future worlds, as much in vain, as in the present life, if they think it can be found in any thing but that which is now so near to them, that it can never be brought nearer,—viz., the Eternal.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'says one of this class, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1158',
        Father: 'Clement of Rome',
        Died_AD: 'c.96',
        Era: 'Apostolic Fathers',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'after we leave this world, we are no longer able to confess sin, and to turn from it',
        Topic: 'Purgatory',
        Subtopics: 'Souls Cannot Return',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            '8:3) affirms, that Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1159',
        Father: 'Justin Martyr',
        Died_AD: 'c.100-165',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Nec tormentis, aut modus ullus aut terminus.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            '35) remarks of the damned: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1160',
        Father: 'Minucius Felix',
        Died_AD: 'c.200',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'Cremabit addictos ardens semper gehenna, et vivacibus flammis vorax poena, nec erit, unde habere tormenta vel requiem possint aliquando, vel finem. Servabantur cum corporibus suis animae infinitis cruciatibus ad dolorem.… Quando istinc excessum fuerit, nullus jam poenitentiae locus est, nullus satisfactionis effectus: hic vita aut amittitur, aut tenetur; hic saluti aeternae cultu Dei, et fructu fidei, providetur.',
        Topic: 'Atonement',
        Subtopics: 'Penal Substitution',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'Demetr.), in similar terms, says of the lost: Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1161',
        Father: 'Augustine',
        Died_AD: '354-430',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'If both things are alike αἰώνιος, then the term must be interpreted to mean either that both are transitory, or that both are everlasting. \'Eternal\' punishment and \'eternal\' life are contrasted with each other. To say that \'eternal\' life will have no end, but that \'eternal\' punishment will have an end, is absurd.',
        Topic: 'Purgatory',
        Subtopics: 'Intermediate State',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            '25:41, 46, which, he maintains, must have the same signification when applied to the punishment of the evil, as to the recompense of the good. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1162',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'or such as thought themselves wise, after having apprehended the real and absolute truth respecting endless punishment, and rejected the delusion, have given themselves up to a vicious life. So that it would have been much better for them to have continued in the delusion, and believed in the eternity of future punishment.',
        Topic: 'Original Sin',
        Subtopics: 'Original Sin',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'CHAPTER II: → CHAPTER III:',
        Notes:
            'he says, Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1163',
        Father: 'Tertullian',
        Died_AD: 'c.220',
        Era: 'Latin Patristic',
        Source_Work: 'Various (via Shedd)',
        Source_Ref: '',
        Quote_Text: 'testimonium animae naturaliter Christianae,',
        Topic: 'Natural Theology',
        Subtopics: 'Innate Knowledge of God',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK SECOND: HISTORY OF APOLOGIES → CHAPTER I: Defences of Christianity in the Apologetic Period',
        Notes:
            'Even amid his polemic against philosophy, Tertullian appeals to the soul\'s natural Christian witness. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1164',
        Father: 'Minucius Felix',
        Died_AD: 'c.200',
        Era: 'Latin Patristic',
        Source_Work: 'Octavius (via Shedd)',
        Source_Ref: '',
        Quote_Text:
            'that is not produced by study, but is generated by the very make and structure of the human mind.',
        Topic: 'Natural Theology',
        Subtopics: 'Innate Knowledge of God',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK SECOND: HISTORY OF APOLOGIES → CHAPTER I: Defences of Christianity in the Apologetic Period',
        Notes:
            'Minucius Felix on natural rationality as a power of apprehension in which Christianity finds corroboration. Shedd, History of Christian Doctrine.'
    },
    {
        ID: 'FC1165',
        Father: 'Arnobius',
        Died_AD: 'c.250-325',
        Era: 'Latin Patristic',
        Source_Work: 'Against the Heathen (via Shedd)',
        Source_Ref: '',
        Quote_Text: 'anima naturaliter sibi conscia Dei.',
        Topic: 'Natural Theology',
        Subtopics: 'Innate Knowledge of God',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK THIRD: HISTORY OF THEOLOGY (TRINITARIANISM) AND CHRISTOLOGY → CHAPTER I: General Doctrine of the Divine Existence',
        Notes:
            'Latin: the soul is naturally conscious of God. Shedd compares this with Tertullian\'s testimonium animae. History of Christian Doctrine.'
    },
    {
        ID: 'FC1166',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd; citing Plato, Timaeus)',
        Source_Ref: '',
        Quote_Text:
            'to find the maker and father of all this universe of existence, is a difficult work, and when he is found, it is impossible to describe him to the mass of mankind,',
        Topic: 'Natural Theology',
        Subtopics: 'Pagan',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK SECOND: HISTORY OF APOLOGIES → CHAPTER II: Defences of Christianity in the Polemic Period',
        Notes:
            'Plato\'s confession in the Timaeus, cited by Origen in Shedd\'s survey of apologetic appeals to pagan theism. History of Christian Doctrine.'
    },
    {
        ID: 'FC1167',
        Father: 'Origen',
        Died_AD: 'c.185-253',
        Era: 'Greek Patristic',
        Source_Work: 'Various (via Shedd; citing Plato)',
        Source_Ref: '',
        Quote_Text:
            'human nature is not competent to seek out God and find him in his pure reality, unless the being seeking is assisted by the being sought',
        Topic: 'Natural Theology',
        Subtopics: 'Pagan',
        Position: 'Reformed',
        Book: SHEDD,
        Section: 'BOOK SECOND: HISTORY OF APOLOGIES → CHAPTER II: Defences of Christianity in the Polemic Period',
        Notes:
            'Platonic passage quoted by Origen: unaided human reason cannot find God in his pure reality. Shedd, History of Christian Doctrine.'
    },
];

function escapeCsvField(value: string): string {
    if (/[",\n\r]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

function rowToCsv(row: PatristicQuoteCsvRow): string {
    return [
        row.ID,
        row.Father,
        row.Died_AD,
        row.Era,
        row.Source_Work,
        row.Source_Ref,
        row.Quote_Text,
        row.Topic,
        row.Subtopics,
        row.Position,
        row.Book,
        row.Section,
        row.Notes
    ]
        .map(escapeCsvField)
        .join(',');
}

function mergeSubtopics(existing: string, incoming: string): string {
    return formatSubtopics([...parseSubtopics(existing), ...parseSubtopics(incoming)]);
}

function mergeNotes(existing: string, incoming: string): string {
    const parts = [existing.trim(), incoming.trim()].filter(Boolean);
    return [...new Set(parts)].join(' ');
}

function fatherMatches(a: string, b: string): boolean {
    const na = normalizeQuoteText(a);
    const nb = normalizeQuoteText(b);
    if (na === nb) return true;
    return na.includes(nb) || nb.includes(na);
}

function overlapRatio(a: string, b: string): number {
    const na = normalizeQuoteText(a);
    const nb = normalizeQuoteText(b);
    if (!na || !nb) return 0;
    if (na === nb) return 1;
    if (na.includes(nb)) return nb.length / na.length;
    if (nb.includes(na)) return na.length / nb.length;

    const shorter = na.length < nb.length ? na : nb;
    const longer = na.length < nb.length ? nb : na;
    const snippet = shorter.slice(0, Math.min(80, shorter.length));
    if (snippet.length >= 40 && longer.includes(snippet)) {
        return snippet.length / longer.length;
    }
    return 0;
}

function findExistingMatch(
    rows: PatristicQuoteCsvRow[],
    father: string,
    plain: string
): PatristicQuoteCsvRow | null {
    let best: PatristicQuoteCsvRow | null = null;
    let bestScore = 0;

    for (const row of rows) {
        if (!fatherMatches(row.Father, father)) continue;
        const ratio = overlapRatio(row.Quote_Text, plain);
        if (ratio > bestScore) {
            bestScore = ratio;
            best = row;
        }
    }

    return bestScore >= 0.45 ? best : null;
}

function main() {
    const csv = fs.readFileSync(CSV_PATH, 'utf8');
    const rows = parsePatristicQuotesCsv(csv);
    const existingIds = new Set(rows.map((row) => row.ID.trim()));

    let added = 0;
    let upgraded = 0;
    let skipped = 0;

    for (const incoming of NEW_QUOTES) {
        if (existingIds.has(incoming.ID)) {
            skipped++;
            continue;
        }

        const match = findExistingMatch(rows, incoming.Father, incoming.Quote_Text);
        if (match) {
            const incomingLonger = incoming.Quote_Text.length > match.Quote_Text.length;
            const incomingContains =
                normalizeQuoteText(incoming.Quote_Text).includes(
                    normalizeQuoteText(match.Quote_Text)
                ) && incoming.Quote_Text.length > match.Quote_Text.length + 20;

            if (incomingLonger || incomingContains) {
                match.Quote_Text = incoming.Quote_Text;
                match.Topic = incoming.Topic;
                match.Subtopics = mergeSubtopics(match.Subtopics, incoming.Subtopics);
                match.Notes = mergeNotes(match.Notes, incoming.Notes);
                if (!match.Book.trim()) match.Book = incoming.Book;
                if (!match.Section.trim()) match.Section = incoming.Section;
                upgraded++;
            } else {
                skipped++;
            }
            continue;
        }

        rows.push(incoming);
        existingIds.add(incoming.ID);
        added++;
    }

    const headers = [
        'ID',
        'Father',
        'Died_AD',
        'Era',
        'Source_Work',
        'Source_Ref',
        'Quote_Text',
        'Topic',
        'Subtopics',
        'Position',
        'Book',
        'Section',
        'Notes'
    ];
    fs.writeFileSync(CSV_PATH, `${[headers.join(','), ...rows.map(rowToCsv)].join('\n')}\n`, 'utf8');
    console.log(
        `Shedd import: added ${added}, upgraded ${upgraded}, skipped ${skipped}.`
    );
}

main();
