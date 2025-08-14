// `https://api.frankfurter.app/latest?amount=100&from=EUR&to=USD`

import {useEffect, useState} from "react";
import {nanoid} from "nanoid";

export default function App() {
    const DEFAULT_FROM_VALUTE = 'RUB';
    const DEFAULT_TO_VALUTE = 'USD';

    const [data, setData] = useState(null);
    const [fromValute, setFromValute] = useState(DEFAULT_FROM_VALUTE);
    const [toValute, setToValute] = useState(DEFAULT_TO_VALUTE);


    const [inputSum, setInputSum] = useState(1);
    const [result, setResult] = useState(0);

    useEffect(() => {

        async function getData() {
            let data = null;

            try {
                const response = await fetch(`https://www.cbr-xml-daily.ru/daily_json.js`);

                if (!response.ok) {
                    throw new Error('Ошибка к серверу: ' + response.status)
                }
                data = await response.json();
            } catch (error) {
                console.log('Ошибка: ' + error)
            }

            data.Valute.RUB = {
                Nominal: 1,
                Value: 1
            }

            const valuteList = data.Valute;
            const valuteKeys = Object.keys(valuteList);

            function getValuteValue(valute, data) {
                const value = data?.Valute[valute]?.Value;
                console.log(`Курс ${value}`)
            }

            return {
                currencyList: valuteKeys,
                getCourse: (valute) => getValuteValue(valute, data),
                data
            }
        }

        async function loadData() {
            const data = await getData();
            console.log(data)
            setData(data)
        }

        loadData();
    }, [])

    // console.log(data);


    /**
     * @description Генератор списка option валюты
     * @returns {unknown[] | undefined} <option>Валюта</option>
     */
    function showValuteList() {
        if (data) {
            return data?.currencyList.map(value =>
                <option value={value}
                        key={nanoid()}
                >{value}</option>
            )
        }
    }

    /**
     * @description Получения значения из селектора
     * @param e Элемент на котором происходит событие
     * @param mode Может иметь from - из какой валюты; to - в какую валюту конвертируем
     */
    function selectedValute(e, mode) {
        const valueValute = e.target.value;

        mode === 'from' ? setFromValute(valueValute) : setToValute(valueValute);
        console.log(mode + ' ' + e.target.value);
    }

    /**
     * Обработчик кнопки конвертации
     * @param fromValute {string} Конвертируемая исходная валюта
     * @param toValute {string} Валюта в которую конвертируем
     * @param inputSum {number} Сумма к конвертации
     * @returns {undefined}
     */
    function convertHandler(fromValute, toValute, inputSum) {
        console.log('в конвертере от ' + fromValute + ' в -> ' + toValute);

        if (fromValute === 'RUB') {
            setResult((inputSum / getValue(toValute)).toFixed(3));
            return;
        }

        function getValue(valute) {
            return data?.data?.Valute[valute].Value;
        }

        function getNominal(valute) {
            return data?.data?.Valute[valute].Nominal;
        }

        // Результат = (Сумма_A * (Value_A / Nominal_A)) / (Value_B / Nominal_B)
        setResult(Math.ceil((inputSum * (getValue(fromValute) / getNominal(fromValute))) / (getValue(toValute) / getNominal(toValute)) * 100) / 100);
    }

    /**
     * @description Обработчик поля ввода суммы конвертации
     * @param e Event
     */
    function handlerInputChange(e) {
        setInputSum(e.target.value);
    }

    /**
     * @description Обработчик перестановки валют
     */
    function handlerSwapValute() {
        setFromValute(toValute);
        setToValute(fromValute);
        convertHandler(fromValute, toValute, inputSum);
    }

    return (
        <div className='main-container'>

            <select className='select-from' value={fromValute} onChange={(e) => selectedValute(e, 'from')}>
                {showValuteList()}
            </select>
            <input className='input-sum-valute' type="text" value={inputSum} onChange={(e) => handlerInputChange(e)}/>

            <button className='swap-btn' onClick={handlerSwapValute}>&#8646;</button>

            <select className='select-to' value={toValute} onChange={(e) => selectedValute(e, 'to')}>
                {showValuteList()}
            </select>
            <button className='convert-btn' onClick={() => convertHandler(fromValute, toValute, inputSum)}>Сonvert</button>
            <p className='output-p'>{`${result} ${toValute}`}</p>
        </div>
    );
}
