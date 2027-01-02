import React from "react"

export default props => (
    <section className="content-header">
        <h1 tabIndex={-1}>{props.title}<small>{props.small}</small></h1>
    </section>
)