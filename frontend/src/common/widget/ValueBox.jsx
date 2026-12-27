/* Caixa de valor do painel: o valor é texto em destaque, não título (WAI, Headings; #24) */
import React from "react"
import Grid from "../layout/Grid"

/* O leitor de tela pode pular o sinal de "-R$ 800,00"; por isso, ele recebe "menos R$ 800,00" */
function Valor({ value }) {
    if (!String(value).startsWith("-")) return value
    return <>
        <span aria-hidden="true">{value}</span>
        <span className="sr-only">menos {value.slice(1)}</span>
    </>
}

export default props => (
    <Grid cols={props.cols}>
        <div className={`small-box bg-${props.color}`}> 
            <div className="inner">
                <p className="small-box-valor"><Valor value={props.value} /></p>
                <p>{props.text}</p>
            </div> 
            <div className="icon">
                <i className={`fa fa-${props.icon}`}></i>
            </div>
        </div>
    </Grid>
)
